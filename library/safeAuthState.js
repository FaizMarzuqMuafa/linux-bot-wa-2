// Penyimpanan sesi WhatsApp yang tahan crash/restart, pengganti useMultiFileAuthState bawaan Baileys.
//
// Masalah di versi bawaan Baileys yang bikin "bad session" saat bot sibuk:
//  1) writeFile menulis LANGSUNG ke file sesi. Kalau proses mati/restart di tengah tulis (panel restart,
//     OOM, crash) atau ada baca yang kebetulan lewat, file jadi terpotong dan JSON-nya rusak.
//  2) readData menelan semua error dan mengembalikan null. File rusak dianggap "sesi tidak ada" dan
//     dibiarkan terus di disk, jadi error Bad MAC / No session muncul berulang.
//  3) creds.json ditulis ulang tiap ada update tanpa cadangan.
//
// Di sini: tulis ke file sementara lalu rename (atomik), kunci per file, file rusak dikarantina ke
// folder _corrupt (bukan dibiarkan), creds.json punya cadangan .bak, dan simpan creds digabung (coalesce).
// Format file identik dengan Baileys, jadi folder "connection" yang sudah ada tetap terbaca.

import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const CORRUPT_DIR = '_corrupt';
const CREDS_FILE = 'creds.json';
const CREDS_BACKUP_EVERY_MS = 60_000;
const MAX_QUARANTINE_FILES = 200;
const STALE_TMP_MS = 60_000;

// Sama persis dengan BufferJSON Baileys; dipakai hanya kalau fork Baileys tidak mengekspornya.
const localBufferJSON = {
  replacer(_key, value) {
    if (Buffer.isBuffer(value) || value instanceof Uint8Array || value?.type === 'Buffer') {
      return { type: 'Buffer', data: Buffer.from(value?.data || value).toString('base64') };
    }
    return value;
  },
  reviver(_key, value) {
    if (typeof value === 'object' && value !== null && (value.buffer === true || value.type === 'Buffer')) {
      const raw = value.data || value.value;
      return typeof raw === 'string' ? Buffer.from(raw, 'base64') : Buffer.from(raw || []);
    }
    return value;
  }
};

// Antrean per file: operasi pada file yang sama berjalan berurutan, file berbeda tetap paralel.
const locks = new Map();
function withLock(key, task) {
  const previous = locks.get(key) || Promise.resolve();
  const run = previous.then(task);
  const tail = run.then(() => {}, () => {});
  locks.set(key, tail);
  tail.then(() => { if (locks.get(key) === tail) locks.delete(key); });
  return run;
}

async function atomicWrite(filePath, text, { sync = false } = {}) {
  const tmp = `${filePath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    if (sync) {
      const handle = await fsp.open(tmp, 'w');
      try {
        await handle.writeFile(text);
        await handle.sync();
      } finally {
        await handle.close();
      }
    } else {
      await fsp.writeFile(tmp, text);
    }
    await fsp.rename(tmp, filePath);
  } catch (error) {
    await fsp.unlink(tmp).catch(() => {});
    throw error;
  }
}

async function quarantine(folder, fileName) {
  try {
    const dir = path.join(folder, CORRUPT_DIR);
    await fsp.mkdir(dir, { recursive: true });
    await fsp.rename(path.join(folder, fileName), path.join(dir, `${fileName}.${Date.now()}`));
    const entries = await fsp.readdir(dir);
    if (entries.length > MAX_QUARANTINE_FILES) {
      const stamp = name => Number(name.split('.').pop()) || 0;
      const extra = entries.sort((a, b) => stamp(a) - stamp(b)).slice(0, entries.length - MAX_QUARANTINE_FILES);
      await Promise.all(extra.map(name => fsp.unlink(path.join(dir, name)).catch(() => {})));
    }
    return true;
  } catch {
    return false;
  }
}

function parseJson(text, reviver) {
  if (!text || !text.trim()) throw new Error('empty');
  return JSON.parse(text, reviver);
}

export async function useSafeMultiFileAuthState(folder, deps = {}) {
  const { initAuthCreds, proto, log = () => {} } = deps;
  const BufferJSON = deps.BufferJSON?.replacer && deps.BufferJSON?.reviver ? deps.BufferJSON : localBufferJSON;
  if (typeof initAuthCreds !== 'function') throw new Error('initAuthCreds tidak tersedia pada paket Baileys.');

  const info = await fsp.stat(folder).catch(() => null);
  if (info && !info.isDirectory()) throw new Error(`Ada file (bukan folder) di ${folder}; hapus atau pakai lokasi lain.`);
  if (!info) await fsp.mkdir(folder, { recursive: true });

  const fixFileName = file => String(file).replace(/\//g, '__').replace(/:/g, '-');
  const fullPath = file => path.join(folder, fixFileName(file));

  const restoreCredsBackup = async () => {
    try {
      const backupText = await fsp.readFile(path.join(folder, `${CREDS_FILE}.bak`), 'utf8');
      const restored = parseJson(backupText, BufferJSON.reviver);
      await atomicWrite(path.join(folder, CREDS_FILE), backupText, { sync: true });
      log(`[SESSION] ${CREDS_FILE} rusak, dipulihkan dari cadangan .bak`);
      return restored;
    } catch {
      return null;
    }
  };

  const readData = file => {
    const name = fixFileName(file);
    const filePath = path.join(folder, name);
    return withLock(filePath, async () => {
      let text;
      try {
        text = await fsp.readFile(filePath, 'utf8');
      } catch {
        return null; // tidak ada / tidak terbaca: perlakuan sama dengan Baileys
      }
      try {
        return parseJson(text, BufferJSON.reviver);
      } catch {
        await quarantine(folder, name);
        log(`[SESSION] ${name} rusak (JSON terpotong), dipindah ke ${CORRUPT_DIR}/`);
        return name === CREDS_FILE ? restoreCredsBackup() : null;
      }
    });
  };

  const writeData = (data, file) => {
    const filePath = fullPath(file);
    return withLock(filePath, () => atomicWrite(filePath, JSON.stringify(data, BufferJSON.replacer)));
  };

  const removeData = file => {
    const filePath = fullPath(file);
    return withLock(filePath, () => fsp.unlink(filePath).catch(() => {}));
  };

  const creds = (await readData(CREDS_FILE)) || initAuthCreds();

  let lastBackupAt = 0;
  const writeCreds = () => {
    const filePath = path.join(folder, CREDS_FILE);
    return withLock(filePath, async () => {
      const now = Date.now();
      if (now - lastBackupAt > CREDS_BACKUP_EVERY_MS) {
        try {
          const current = await fsp.readFile(filePath, 'utf8');
          parseJson(current, BufferJSON.reviver); // cadangkan hanya yang valid
          await atomicWrite(`${filePath}.bak`, current);
          lastBackupAt = now; // hanya dicatat kalau cadangan benar-benar berhasil
        } catch {}
      }
      await atomicWrite(filePath, JSON.stringify(creds, BufferJSON.replacer), { sync: true });
    });
  };

  // Banyak "creds.update" berdekatan cukup menghasilkan satu tulisan terbaru.
  let saving = null;
  let dirty = false;
  const saveCreds = () => {
    dirty = true;
    if (!saving) {
      saving = (async () => {
        try {
          while (dirty) {
            dirty = false;
            await writeCreds();
          }
        } finally {
          saving = null;
        }
      })();
    }
    return saving;
  };

  const toAppStateKey = value => {
    const type = proto?.Message?.AppStateSyncKeyData;
    if (!value || !type) return value;
    return typeof type.fromObject === 'function' ? type.fromObject(value) : value;
  };

  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          await Promise.all(ids.map(async id => {
            let value = await readData(`${type}-${id}.json`);
            if (type === 'app-state-sync-key' && value) value = toAppStateKey(value);
            data[id] = value;
          }));
          return data;
        },
        set: async data => {
          const tasks = [];
          for (const category in data) {
            for (const id in data[category]) {
              const value = data[category][id];
              const file = `${category}-${id}.json`;
              tasks.push(value ? writeData(value, file) : removeData(file));
            }
          }
          await Promise.all(tasks);
        }
      }
    },
    saveCreds,
    flush: async () => {
      while (saving) await saving;
    }
  };
}

// Periksa semua file sesi: karantina yang JSON-nya rusak, hapus sisa .tmp lama, pulihkan creds.json dari .bak.
// Dipanggil saat bot start dan sebelum menyambung ulang setelah bad session (500).
export async function sanitizeSessionDir(folder, { minAgeMs = 3000, concurrency = 24, log = () => {}, BufferJSON } = {}) {
  const reviver = (BufferJSON?.reviver) || localBufferJSON.reviver;
  const report = { scanned: 0, quarantined: [], removedTmp: 0, restoredCreds: false, credsCorrupt: false };
  let names;
  try {
    names = await fsp.readdir(folder);
  } catch {
    return report;
  }
  const candidates = names.filter(name => name.endsWith('.json') || name.endsWith('.tmp'));
  let cursor = 0;

  const inspect = name => {
    const filePath = path.join(folder, name);
    return withLock(filePath, async () => {
      let st;
      try { st = await fsp.stat(filePath); } catch { return; }
      if (!st.isFile()) return;
      const age = Date.now() - st.mtimeMs;
      if (name.endsWith('.tmp')) {
        if (age > STALE_TMP_MS) {
          await fsp.unlink(filePath).catch(() => {});
          report.removedTmp += 1;
        }
        return;
      }
      if (age < minAgeMs) return;
      report.scanned += 1;
      try {
        parseJson(await fsp.readFile(filePath, 'utf8'), reviver);
        return;
      } catch {}
      if (name === CREDS_FILE) {
        try {
          const backupText = await fsp.readFile(`${filePath}.bak`, 'utf8');
          parseJson(backupText, reviver);
          await atomicWrite(filePath, backupText, { sync: true });
          report.restoredCreds = true;
          log(`[SESSION] ${CREDS_FILE} rusak, dipulihkan dari cadangan .bak`);
        } catch {
          report.credsCorrupt = true;
        }
        return;
      }
      if (await quarantine(folder, name)) report.quarantined.push(name);
    });
  };

  const worker = async () => {
    while (cursor < candidates.length) {
      const name = candidates[cursor++];
      try { await inspect(name); } catch {}
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, candidates.length)) }, worker));
  if (report.quarantined.length) {
    log(`[SESSION] ${report.quarantined.length} file sesi rusak dikarantina ke ${CORRUPT_DIR}/ (Baileys akan membuat ulang saat dibutuhkan).`);
  }
  return report;
}

export default { useSafeMultiFileAuthState, sanitizeSessionDir };
