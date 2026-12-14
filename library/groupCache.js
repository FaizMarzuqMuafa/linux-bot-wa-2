// Cache metadata grup + rem saat WhatsApp membalas rate-overlimit.
//
// Masalah sebelumnya: Serialize() memanggil groupMetadata untuk SETIAP pesan grup. Cache hanya 30 detik dan
// saat WhatsApp sudah membatasi (rate-overlimit) grup yang belum punya cache terus diketuk lagi tiap pesan,
// sehingga pembatasan tidak pernah reda dan log penuh "[METADATA GRUP] ... rate-overlimit".
//
// Sekarang:
//   - data dianggap segar 2 menit (cache dibersihkan otomatis oleh event group-participants/groups.update);
//   - begitu kena rate-overlimit, semua pengambilan baru ditahan beberapa detik (20 -> 45 -> 90 -> 180 dtk)
//     dan dilayani dari cache lama kalau ada;
//   - tanpa cache sama sekali, error dilempar langsung tanpa mengetuk WhatsApp lagi.

const umurSegarMs = 120_000;
const jedaLimit = [20_000, 45_000, 90_000, 180_000];
const resetPelanggaranMs = 10 * 60_000;

const kondisiLimit = { sampai: 0, pelanggaran: 0, terakhir: 0 };

const adalahRateLimit = error =>
  error?.data === 429 ||
  error?.output?.statusCode === 429 ||
  /rate[-_ ]?overlimit|rate[ -]?limit|too many requests|\b429\b/i.test(String(error?.message || error || ''));

function catatLimit() {
  const sekarang = Date.now();
  if (sekarang < kondisiLimit.sampai) return;
  if (sekarang - kondisiLimit.terakhir > resetPelanggaranMs) kondisiLimit.pelanggaran = 0;
  kondisiLimit.pelanggaran += 1;
  kondisiLimit.terakhir = sekarang;
  kondisiLimit.sampai = sekarang + jedaLimit[Math.min(kondisiLimit.pelanggaran - 1, jedaLimit.length - 1)];
}

export function statusLimitGrup() {
  return { ...kondisiLimit, aktif: Date.now() < kondisiLimit.sampai, sisaMs: Math.max(0, kondisiLimit.sampai - Date.now()) };
}

export function hapusCacheGrup(conn, idGrup) {
  conn.__xeryuuGroupMetadataCache?.delete(idGrup);
}

export function pasangCacheGrup(conn) {
  if (conn.__groupCachePasang) return;
  Object.defineProperty(conn, '__groupCachePasang', { value: true, configurable: true });

  if (!conn.__xeryuuGroupMetadataCache) {
    Object.defineProperty(conn, '__xeryuuGroupMetadataCache', { value: new Map(), configurable: true });
  }
  const cache = conn.__xeryuuGroupMetadataCache;
  const sedangDiambil = new Map();
  const ambilAsli = conn.groupMetadata.bind(conn);

  conn.groupMetadata = async idGrup => {
    const tersimpan = cache.get(idGrup);
    const umur = tersimpan?.time ? Date.now() - tersimpan.time : Infinity;
    if (tersimpan?.data && umur < umurSegarMs) return tersimpan.data;
    if (sedangDiambil.has(idGrup)) return sedangDiambil.get(idGrup);

    if (Date.now() < kondisiLimit.sampai) {
      if (tersimpan?.data) return tersimpan.data;
      const error = new Error('rate-overlimit (pengambilan metadata grup ditahan sementara)');
      error.data = 429;
      throw error;
    }

    const proses = ambilAsli(idGrup)
      .then(data => {
        if (data) cache.set(idGrup, { data, time: Date.now() });
        return data;
      })
      .catch(error => {
        if (adalahRateLimit(error)) catatLimit();
        if (tersimpan?.data) return tersimpan.data;
        throw error;
      })
      .finally(() => sedangDiambil.delete(idGrup));

    sedangDiambil.set(idGrup, proses);
    return proses;
  };

  conn.ev?.on('group-participants.update', update => {
    if (update?.id) hapusCacheGrup(conn, update.id);
  });
  conn.ev?.on('groups.update', daftar => {
    for (const update of daftar || []) if (update?.id) hapusCacheGrup(conn, update.id);
  });
}

// Cache untuk jalur KIRIM Baileys (opsi cachedGroupMetadata).
// Tanpa opsi ini, SETIAP sendMessage/relayMessage ke grup memanggil iq groupMetadata ke server WhatsApp
// (pembungkus conn.groupMetadata di atas tidak dipakai karena Baileys memegang fungsi aslinya sendiri).
// Efeknya: satu balasan di grup = satu query tambahan -> rate-overlimit, "bad ack", dan balasan lambat.
// Cache ini memakai Map yang sama dengan pasangCacheGrup, jadi event peserta/grup ikut menghapusnya.
const umurKirimMs = 5 * 60_000;

export function buatCacheGrupSocket() {
  const cache = new Map();
  return {
    cachedGroupMetadata: async idGrup => {
      const item = cache.get(idGrup);
      if (item?.data && Array.isArray(item.data.participants) && Date.now() - item.time < umurKirimMs) return item.data;
      return undefined;
    },
    pasang(conn) {
      if (conn && !conn.__xeryuuGroupMetadataCache) {
        Object.defineProperty(conn, '__xeryuuGroupMetadataCache', { value: cache, configurable: true });
      }
      return conn;
    }
  };
}
