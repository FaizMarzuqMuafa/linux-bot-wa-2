

const awalanDebug = ['[PM-TRACE]', '[COMMAND ROUTE]', '[COMMAND RECEIVED]', '[SELF MESSAGE]', '[PRIVATE MESSAGE'];
const awalanPenting = ['[PESAN]', '[DIBLOKIR]'];
const jendelaDuplikatMs = 30_000;
const batasPer10Detik = 80;

export function pasangKonsolRingkas() {
  if (console.__ringkasPasang) return;
  const aslinya = { log: console.log.bind(console), info: console.info.bind(console), debug: console.debug.bind(console) };
  const debugAktif = process.env.XERYUU_DEBUG_MESSAGES === '1';
  const terakhir = new Map();
  let jendelaMulai = Date.now();
  let dicetak = 0;
  let dibuang = 0;

  function saring(cetak, args) {
    const baris = typeof args[0] === 'string' ? args[0] : '';
    if (awalanPenting.some(awalan => baris.startsWith(awalan))) return cetak(...args);
    if (!debugAktif && awalanDebug.some(awalan => baris.startsWith(awalan))) return;

    const sekarang = Date.now();
    if (sekarang - jendelaMulai > 10_000) {
      if (dibuang) cetak(`[LOG] ${dibuang} baris log disembunyikan dalam 10 detik terakhir (terlalu ramai).`);
      jendelaMulai = sekarang;
      dicetak = 0;
      dibuang = 0;
    }

    if (baris) {
      const kunci = baris.slice(0, 200);
      if (sekarang - (terakhir.get(kunci) || 0) < jendelaDuplikatMs) { dibuang += 1; return; }
      terakhir.set(kunci, sekarang);
      if (terakhir.size > 500) for (const [isi, waktu] of terakhir) if (sekarang - waktu > jendelaDuplikatMs) terakhir.delete(isi);
    }

    if (dicetak >= batasPer10Detik) { dibuang += 1; return; }
    dicetak += 1;
    cetak(...args);
  }

  console.log = (...args) => saring(aslinya.log, args);
  console.info = (...args) => saring(aslinya.info, args);
  console.debug = (...args) => saring(aslinya.debug, args);
  Object.defineProperty(console, '__ringkasPasang', { value: true });
}
