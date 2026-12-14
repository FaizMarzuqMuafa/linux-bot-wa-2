import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATABASE_DIR = path.join(ROOT_DIR, 'library', 'database');
const CONFIG_FILE = path.join(DATABASE_DIR, 'tools-limit.json');
const USAGE_FILE = path.join(DATABASE_DIR, 'tools-usage.json');

export const COST_PER_COMMAND = 5;
export const DEFAULT_FREE_LIMIT = 50;
export const DEFAULT_PREMIUM_LIMIT = 500;

export const MARKER_LIMIT = '🎟️';
export const MARKER_PREMIUM = '👑';

const FREE_FOLDERS = new Set(['game', 'rpg', 'economy', 'main', 'system', 'owner', 'store', 'group', 'admin', 'fun', 'cewerandom', 'relationship', 'quotes', 'ajaib', 'islamic']);
const FREE_FILES = new Set([
  'rpgFun.js', 'v18Addons.js',
  // Tebak-tebakan & game umum (folder-nya sendiri berlimit, jadi dibebaskan per file)
  'education/asahotak.js', 'education/family100.js', 'education/mathbattle.js', 'education/susunkata.js',
  'education/tebakangka.js', 'education/tebakanimasi.js', 'education/tebakanime.js', 'education/tebakbendera.js',
  'education/tebakbenderav2.js', 'education/tebakgambar.js', 'education/tebakkata.js', 'education/tebakkimia.js',
  'education/tebaklagu.js', 'education/tebakemoji.js', 'education/cepattepat.js', 'education/f100.js',
  'misc/cepat.js', 'misc/siapaaku.js', 'misc/judi.js', 'misc/judipvp.js', 'misc/judistats.js',
  'music/guesssong.js',
  'ekstra/anagram.js', 'ekstra/kuis.js', 'ekstra/mathrush.js', 'ekstra/sambungkata.js', 'ekstra/topgame.js',
  'live/gamelive.js', 'live/games.js', 'live/tetrislive.js', 'live/wordlelive.js', 'media/richgamepage.js',
  // RPG
  'live/rpglive.js',
  // Islami
  'dunia/bilal.js', 'dunia/quran.js', 'ekstra/ibadah.js', 'ekstra/tasbih.js',
  'tambahan/ai-muslimai.js', 'tambahan/islamic-murrotal.js', 'misc/gislam.js', 'praktis/zakat.js'
]);
const LEGACY_LIMITS = readJsonObject(path.join(ROOT_DIR, 'library', 'legacyCommandLimits.json'), { limited: [], free: [] });
const LEGACY_LIMITED_COMMANDS = new Set(LEGACY_LIMITS.limited || []);
const LEGACY_FREE_COMMANDS = new Set(LEGACY_LIMITS.free || []);

const PREMIUM_ONLY_FOLDERS = new Set(['premium']);

const FREE_COMMAND_PATTERN = /^(nokos|topup|sewa|jadibot|stopjadibot|listjadibot|belijadibot|belisewa|ordersewa|listsewa|ceksewa|addsewa|delsewa|aktifsewa|mulaisewa|perpanjangsewa)/;

export const FREE_COMMANDS = new Set([
  'limit', 'limittools', 'limitools', 'cektools', 'sisatools', 'settoolslimit',
  'menu', 'help', 'start', 'allmenu', 'ping', 'owner', 'premium', 'listprem', 'cekprem',
  'salam', 'afk', 'unafk',
  'listonline'
]);

function getTodayKey() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function readJsonObject(file, fallback) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonSafely(file, data) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tempFile = `${file}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempFile, file);
    return true;
  } catch (error) {
    console.error('[LIMIT] Gagal menyimpan data:', error?.message || error);
    return false;
  }
}

function toPositiveInteger(value, fallback) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

export function getLimits() {
  const config = readJsonObject(CONFIG_FILE, {});
  return {
    free: toPositiveInteger(config.free, DEFAULT_FREE_LIMIT),
    premium: toPositiveInteger(config.premium, DEFAULT_PREMIUM_LIMIT)
  };
}

export function setLimits({ free, premium }) {
  const current = getLimits();
  const next = {
    free: toPositiveInteger(free, current.free),
    premium: toPositiveInteger(premium, current.premium)
  };
  writeJsonSafely(CONFIG_FILE, next);
  return next;
}

function loadTodayUsage() {
  const usage = readJsonObject(USAGE_FILE, {});
  const today = getTodayKey();
  if (usage.date !== today || !usage.users || typeof usage.users !== 'object') {
    return { date: today, users: {} };
  }
  return usage;
}

export function getUsage(userJid, isPremium = false) {
  const limits = getLimits();
  const max = isPremium ? limits.premium : limits.free;
  const used = Number(loadTodayUsage().users[String(userJid || '')]) || 0;
  const remaining = Math.max(0, max - used);
  return {
    used,
    max,
    remaining,
    commandsLeft: Math.floor(remaining / COST_PER_COMMAND),
    premium: Boolean(isPremium),
    limits
  };
}

function getPluginFolder(pluginFile) {
  const parts = String(pluginFile || '').replace(/\\/g, '/').split('/');
  return parts.length > 1 ? parts[0] : '';
}

export function isPremiumOnlyCommand(pluginFile) {
  return PREMIUM_ONLY_FOLDERS.has(getPluginFolder(pluginFile));
}

export function isLimitedCommand(command, pluginFile) {
  const name = String(command || '').toLowerCase();
  if (FREE_COMMANDS.has(name) || LEGACY_FREE_COMMANDS.has(name) || FREE_COMMAND_PATTERN.test(name)) return false;
  const normalizedFile = String(pluginFile || '').replace(/\\/g, '/');
  if (FREE_FILES.has(normalizedFile)) return false;
  return !FREE_FOLDERS.has(getPluginFolder(normalizedFile));
}

export function isLegacyLimitedCommand(command) {
  const name = String(command || '').toLowerCase();
  return LEGACY_LIMITED_COMMANDS.has(name) && !FREE_COMMAND_PATTERN.test(name);
}

export function getCommandMarker(isPremium) {
  return isPremium ? MARKER_PREMIUM : MARKER_LIMIT;
}

// Laporan pemotongan limit. Sengaja TANPA garis/bingkai: hanya emoji, huruf tebal, dan jarak antar baris.
function formatPrefixedCommand(prefix, command) {
  const mark = String(prefix || '.').trim() || '.';
  return `${mark}${String(command || '').trim()}`;
}

export function buildCostNotice({ command, prefix = '.', used, max, isPremium, limits }) {
  const remaining = Math.max(0, max - used);
  const commandsLeft = Math.floor(remaining / COST_PER_COMMAND);
  const lines = [
    `${MARKER_LIMIT} *LIMIT TERPOTONG*`,
    '',
    `📌 Command: *${formatPrefixedCommand(prefix, command)}*`,
    `🔻 Terpotong: *${COST_PER_COMMAND} limit*`,
    `💎 Sisa limit: *${remaining}* dari *${max}*`,
    ''
  ];
  if (commandsLeft <= 0) {
    lines.push('⚠️ Ini command terakhirmu untuk hari ini');
  } else {
    lines.push(`🔁 Cukup untuk *${commandsLeft}* command lagi`);
  }
  if (isPremium) {
    lines.push(`${MARKER_PREMIUM} Status: *Premium*`);
  } else {
    lines.push('🆓 Status: *Gratis*');
    lines.push(`${MARKER_PREMIUM} Premium mendapat *${limits.premium}* limit per hari`);
  }
  lines.push('🕛 Limit kembali penuh setiap pukul 00.00 WIB');
  return lines.join('\n');
}

// ── Deteksi "command dipanggil tanpa input" ────────────────────────────────
// Kalau user hanya mengetik command tanpa bahan (teks/link/reply/media) dan bot cuma membalas
// petunjuk pemakaian, command itu belum benar-benar dijalankan → limit tidak boleh terpotong.
const MEDIA_TYPES = /(image|video|audio|sticker|document|contact|location|poll)/i;

// Huruf kecil-kapital (ᴜsᴀɢᴇ) tidak ikut dinormalisasi NFKC, jadi dipetakan manual supaya
// balasan bergaya seperti "ᴜsᴀɢᴇ: .cmd" tetap terbaca sebagai teks biasa.
const SMALL_CAPS = {
  'ᴀ': 'a', 'ʙ': 'b', 'ᴄ': 'c', 'ᴅ': 'd', 'ᴇ': 'e', 'ꜰ': 'f', 'ɢ': 'g', 'ʜ': 'h', 'ɪ': 'i', 'ᴊ': 'j',
  'ᴋ': 'k', 'ʟ': 'l', 'ᴍ': 'm', 'ɴ': 'n', 'ᴏ': 'o', 'ᴘ': 'p', 'ǫ': 'q', 'ʀ': 'r', 'ꜱ': 's', 'ᴛ': 't',
  'ᴜ': 'u', 'ᴠ': 'v', 'ᴡ': 'w', 'ʏ': 'y', 'ᴢ': 'z'
};

export function normalizeReplyText(text) {
  let value = String(text ?? '');
  try { value = value.normalize('NFKC'); } catch {}
  value = value
    .replace(/[ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡʏᴢ]/g, ch => SMALL_CAPS[ch] || ch)
    .replace(/[\u200b-\u200f\u2060\ufe0e\ufe0f]/g, '')
    // "T I K T O K" (huruf berspasi) → "TIKTOK"
    .replace(/\b(?:[A-Za-z] ){3,}[A-Za-z]\b/g, run => run.replace(/ /g, ''));
  return value.trim();
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PROMPT_CUES = [
  /\b(harap|silakan|silahkan|mohon|tolong)\b/i,
  /\b(masukkan|masukan|sertakan|tentukan|isi)\b/i,
  /\b(balas|reply|kirim(kan)?)\b.{0,30}\b(pesan|gambar|foto|video|stiker|sticker|teks|link|url|file|dokumen|audio|media)\b/i,
  /\b(contoh|example|usage|penggunaan|cara (pakai|penggunaan)|format|syntax|sintaks)\b/i,
  /(belum (ada )?(input|teks|link)|tidak (boleh )?kosong|wajib (diisi|ada))/i,
  // Pertanyaan balik singkat: "mana foto nya?", "Usernamenya mana.", "apa yg kamu cari"
  /\bmana\b[^\n]{0,30}[?.!…]*\s*$/i,
  /\bapa\s+(yg|yang)\s+(kamu|anda|mau|ingin|dicari|cari)\b/i,
  /\b(mau|ingin)\s+(cari|download|unduh|tanya|buat|bikin)\s+apa\b/i
];

export function hasCommandInput(context = {}) {
  const m = context.m || {};
  if (String(context.text || '').trim()) return true;
  if (Array.isArray(context.args) && context.args.some(arg => String(arg || '').trim())) return true;
  if (m.quoted) return true;
  if (Array.isArray(m.mentionedJid) && m.mentionedJid.length) return true;
  if (MEDIA_TYPES.test(String(m.mtype || m.type || ''))) return true;
  return false;
}

// Balasan yang menandakan command GAGAL (bukan sekadar petunjuk input). Sengaja dibuat ketat supaya
// jawaban normal (mis. jawaban AI yang kebetulan memuat kata "error") tidak ikut dianggap gagal:
// kata kunci hanya dihitung di awal pesan, atau dalam bentuk frasa kegagalan yang jelas.
const FAILURE_CUES = [
  /^\s*(❌|⛔|🚫|✖️|⚠️)/u,
  /^\s*(maaf[,.!]?\s+)?(gagal|error|galat|kesalahan|terjadi (kesalahan|error))\b/i,
  /\b(gagal|tidak berhasil)\s+(memproses|mengunduh|mengambil|membuat|mengirim|menghubungi|mengonversi|mengubah|mencari|memuat|menemukan|diproses|diunduh|dikirim|dimuat)\b/i,
  /\b(tidak|belum|bukan)\s+(valid|didukung|ditemukan|tersedia|dikenali|dapat diproses|bisa diproses)\b/i,
  /\b(time-?out|timed out|kedaluwarsa|server (sibuk|error|down))\b/i,
  /\b(harap|silakan|silahkan|mohon|pastikan)\b.{0,60}\b(valid|benar|sesuai|didukung)\b/i
];

// Balasan "sedang diproses": diabaikan saat menilai hasil command (command yang bilang "tunggu"
// lalu gagal tetap dihitung gagal). Balasan seperti ini juga menandakan command sudah mulai bekerja,
// jadi bukan sekadar petunjuk input.
const PROGRESS_CUES = [
  /^\s*(⏳|⌛|🔄|🕐)/u,
  /^\s*(loading|memuat|memproses|processing|tunggu|wait|sebentar)\b[^\n]{0,30}$/i,
  /\b(mohon tunggu|harap tunggu|tunggu sebentar|sedang (diproses|memproses|mencari|mengunduh|mengambil|membuat|menunggu|dikerjakan)|please wait)\b/i
];

// Balasan teks pendek tanpa media dianggap "belum ada hasil" bila user tidak memberi input.
const SHORT_REPLY_MAX = 320;

// 'failure' | 'prompt' | 'progress' | 'other'
// command/prefix (opsional): balasan yang menyebut command itu sendiri (".ttfoto https://...")
// hampir pasti petunjuk pemakaian.
export function classifyReply(text, { command = '' } = {}) {
  const value = normalizeReplyText(text);
  if (!value || value.length > 700) return 'other';
  if (FAILURE_CUES.some(pattern => pattern.test(value))) return 'failure';
  // "progress" dicek sebelum "prompt": "Mohon tunggu..." memuat kata "mohon" yang juga ciri petunjuk input.
  if (PROGRESS_CUES.some(pattern => pattern.test(value))) return 'progress';
  if (PROMPT_CUES.some(pattern => pattern.test(value))) return 'prompt';
  const name = String(command || '').trim().toLowerCase();
  if (name && new RegExp(`(?<![\\w])[^\\w\\s]{1,2}${escapeRegExp(name)}(?![\\w])`, 'i').test(value)) return 'prompt';
  return 'other';
}

// Dipakai juga oleh jalur engine legacy (hanya saat command dipanggil tanpa input), jadi balasan
// gagal ikut dihitung: command tanpa input yang dibalas error tidak memotong limit.
export function isInputPromptReply(text, options) {
  const kind = classifyReply(text, options);
  return kind === 'prompt' || kind === 'failure';
}

// ── Pencatat pesan yang dikirim command lewat conn ─────────────────────────
// Tidak semua command membalas lewat replyV1/m.reply; banyak yang memanggil conn.sendMessage langsung
// (teks petunjuk, atau media hasil). Pembungkus ini mencatat pesan teks biasa dan menandai bila ada
// pesan non-teks (gambar/video/audio/stiker/dokumen/tombol/dll.) atau pemanggilan send*/relay*,
// supaya command yang benar-benar mengirim hasil tidak keliru dianggap "belum ada input".
const TEXT_ONLY_KEYS = new Set(['text', 'mentions', 'contextInfo', 'linkPreview', 'ephemeralExpiration', 'ai']);
const NON_OUTPUT_SEND = /^send(Presence|Receipt|Receipts|Node|Retry|Peer|Raw|Wam)/i;
const SEND_LIKE = /^(send|relay|forward|copyNForward)/i;

export function noteSentContent(sent, content) {
  try {
    if (!content || typeof content !== 'object') { sent.other = true; return; }
    const keys = Object.keys(content);
    if (!keys.length) return;
    // reaksi / hapus / sunting pesan bukan hasil command
    if (keys.every(key => key === 'react' || key === 'delete' || key === 'edit')) return;
    if (typeof content.text === 'string' && keys.every(key => TEXT_ONLY_KEYS.has(key))) {
      sent.texts.push(content.text);
      return;
    }
    sent.other = true;
  } catch {
    sent.other = true;
  }
}

export function trackConnSends(conn, sink = null) {
  const sent = sink && Array.isArray(sink.texts) ? sink : { texts: [], other: false };
  if (!conn || (typeof conn !== 'object' && typeof conn !== 'function')) return { conn, sent };
  const proxy = new Proxy(conn, {
    get(target, prop) {
      const value = Reflect.get(target, prop, target);
      if (typeof value !== 'function' || typeof prop !== 'string') return value;
      if (prop === 'sendMessage') {
        return function trackedSendMessage(jid, content, ...rest) {
          noteSentContent(sent, content);
          return value.call(target, jid, content, ...rest);
        };
      }
      if (SEND_LIKE.test(prop) && !NON_OUTPUT_SEND.test(prop)) {
        return function trackedSend(...args) {
          sent.other = true;
          return value.apply(target, args);
        };
      }
      return value;
    }
  });
  return { conn: proxy, sent };
}

// Menilai hasil sebuah command dari balasan yang dikirimnya.
//   'no-input' — hanya petunjuk pemakaian (user belum memberi input)
//   'failed'   — semua balasan bermakna adalah kegagalan (atau petunjuk input saat input memang kosong)
//   'ok'       — selain itu (termasuk bila tidak ada balasan yang tertangkap): limit tetap terpotong
// Petunjuk input hanya dihitung bila input kosong; kalau user sudah memberi input, jawaban yang
// kebetulan memuat kata seperti "silakan" atau "contoh" tidak boleh dianggap gagal.
// sent (opsional) = hasil trackConnSends: pesan yang dikirim langsung lewat conn.
export function judgeRun(replies, { hasInput = true, command = '', sent = null } = {}) {
  const options = { command };
  const texts = [...(Array.isArray(replies) ? replies : []), ...(Array.isArray(sent?.texts) ? sent.texts : [])];
  const kinds = texts.map(reply => classifyReply(reply, options));
  const meaningful = kinds.filter(kind => kind !== 'progress');
  const sawProgress = meaningful.length !== kinds.length;
  // Ada media / pesan non-teks terkirim → command benar-benar berjalan.
  if (sent?.other) return 'ok';
  if (!meaningful.length) return 'ok';
  if (!hasInput && meaningful.every(kind => kind === 'prompt')) return 'no-input';
  if (meaningful.every(kind => kind === 'failure' || (!hasInput && kind === 'prompt'))) return 'failed';
  // Tanpa input, tanpa tanda "sedang diproses", dan hanya balasan teks pendek (mis. "mana foto nya?"):
  // command belum berjalan.
  if (!hasInput && !sawProgress && texts.every(reply => {
    const value = normalizeReplyText(reply);
    return value && value.length <= SHORT_REPLY_MAX;
  })) return 'no-input';
  return 'ok';
}

export function buildNoInputNotice({ command, prefix = '.' } = {}) {
  return [
    '↩️ *LIMIT TIDAK TERPOTONG*',
    '',
    `📌 Command: *${formatPrefixedCommand(prefix, command)}* belum dijalankan karena belum ada input`
  ].join('\n');
}

export function buildRefundNotice({ command, prefix = '.', used, max }) {
  const remaining = Math.max(0, max - used);
  return [
    '↩️ *LIMIT DIKEMBALIKAN*',
    '',
    `📌 Command: *${formatPrefixedCommand(prefix, command)}* tidak selesai`,
    `💎 Sisa limit: *${remaining}* dari *${max}*`
  ].join('\n');
}

// Kirim laporan ke user sebagai balasan dokumen (replyV1, sama seperti balasan command lain).
// Ditunggu maksimal 8 detik supaya WhatsApp yang lambat tidak menahan command.
export async function sendQuotaReport(context = {}, text = '') {
  if (!text) return;
  const replyFn = [context.replyV1, context.reply].find(fn => typeof fn === 'function');
  const conn = context.conn;
  const m = context.m;
  let send;
  if (replyFn) send = () => replyFn(text);
  else if (conn && typeof conn.sendMessage === 'function' && m?.chat) send = () => conn.sendMessage(m.chat, { text }, m.key ? { quoted: m } : undefined);
  else return;
  let timer;
  try {
    await Promise.race([
      Promise.resolve().then(send),
      new Promise(resolve => { timer = setTimeout(resolve, 8000); })
    ]);
  } catch (error) {
    console.error('[LIMIT] Gagal mengirim laporan limit:', error?.message || error);
  } finally {
    clearTimeout(timer);
  }
}

const NO_QUOTA = Object.freeze({ blocked: false, marker: '', refunded: false, refund() {} });

function buildBlockedMessage({ used, max, isPremium, limits }) {
  return [
    '╭──「 🚫 *LIMIT HABIS* 」',
    '│',
    `│ Limit harianmu terpakai *${used}/${max}*.`,
    `│ Setiap command memakai *${COST_PER_COMMAND}* limit.`,
    '│',
    isPremium
      ? `│ ${MARKER_PREMIUM} Kamu sudah premium. Limit kembali besok.`
      : `│ ${MARKER_PREMIUM} Premium mendapat *${limits.premium}* limit/hari.`,
    '├─ 🕛 Reset otomatis pukul 00.00 WIB',
    '╰─ Cek sisa limit: .limittools'
  ].join('\n');
}

export function consumeCommandQuota({ command, filename, context = {} } = {}) {
  const isPremium = Boolean(context.isPremium);
  const isOwner = Boolean(context.isCreator || context.isOwner);
  const userJid = String(context.m?.sender || '');

  if (isPremiumOnlyCommand(filename) && !isPremium && !isOwner) {
    return {
      blocked: true,
      marker: MARKER_PREMIUM,
      message: `${MARKER_PREMIUM} Command *${command}* khusus user premium.`,
      refund() {}
    };
  }

  if (!isLimitedCommand(command, filename)) return NO_QUOTA;
  // Klik tombol/list dari balasan sebuah command = lanjutan proses, bukan command utama → gratis.
  if (context.isButtonResponse) return NO_QUOTA;
  if (isOwner || !userJid) return NO_QUOTA;

  const usage = loadTodayUsage();
  const limits = getLimits();
  const max = isPremium ? limits.premium : limits.free;
  const used = Number(usage.users[userJid]) || 0;

  if (used + COST_PER_COMMAND > max) {
    return {
      blocked: true,
      marker: getCommandMarker(isPremium),
      message: buildBlockedMessage({ used, max, isPremium, limits }),
      refund() {}
    };
  }

  usage.users[userJid] = used + COST_PER_COMMAND;
  writeJsonSafely(USAGE_FILE, usage);

  const prefix = context.prefix || '.';
  const noticeInfo = { command, prefix, used: used + COST_PER_COMMAND, max, isPremium, limits };

  let alreadyRefunded = false;
  return {
    blocked: false,
    marker: getCommandMarker(isPremium),
    notice: buildCostNotice(noticeInfo),
    refundNotice: '',
    refund(reason = 'failed') {
      if (alreadyRefunded) return;
      alreadyRefunded = true;
      const latest = loadTodayUsage();
      const current = Number(latest.users[userJid]) || 0;
      if (latest.date === usage.date && current >= COST_PER_COMMAND) {
        latest.users[userJid] = current - COST_PER_COMMAND;
        writeJsonSafely(USAGE_FILE, latest);
        this.refunded = true;
        // Command belum dijalankan karena belum ada input → limit tidak terpotong, dan bot diam
        // (tanpa notifikasi). Berlaku untuk semua command berlimit karena jalur plugin dan jalur
        // legacy sama-sama hanya mengirim refundNotice kalau isinya tidak kosong.
        this.refundNotice = reason === 'no-input'
          ? ''
          : buildRefundNotice({ command, prefix, used: latest.users[userJid], max });
      }
    }
  };
}

export const consumeToolQuota = consumeCommandQuota;
export const isLimitedTool = isLimitedCommand;

export default {
  getLimits,
  setLimits,
  getUsage,
  isLimitedCommand,
  isLimitedTool,
  isPremiumOnlyCommand,
  consumeCommandQuota,
  consumeToolQuota,
  buildCostNotice,
  buildRefundNotice,
  buildNoInputNotice,
  hasCommandInput,
  isInputPromptReply,
  classifyReply,
  judgeRun,
  trackConnSends,
  normalizeReplyText,
  sendQuotaReport,
  getCommandMarker,
  isLegacyLimitedCommand,
  COST_PER_COMMAND,
  DEFAULT_FREE_LIMIT,
  DEFAULT_PREMIUM_LIMIT
};
