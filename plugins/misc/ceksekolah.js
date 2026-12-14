import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
// ===== DEPS =====
var axiosValue = (await import('axios')).default;
var fsValue = (await import('node:fs')).default;
var pathValue = (await import('node:path')).default;
var osValue = (await import('node:os')).default;

var client = axiosValue.create({
  timeout: 15000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7'
  }
});

// ===== SCRAPER ENGINE =====
// Endpoint referensi ini bisa berubah sewaktu-waktu. 
// Kalau gagal, lo harus intercept XHR di web dapo.kemdikbud.go.id
var getSiswaByNpsn = async function(npsn) {
  var endpoints = [
    'https://dapo.kemdikbud.go.id/api/v1/sekolah/' + npsn + '/siswa',
    'https://referensi.data.kemdikbud.go.id/api/v1/sekolah/' + npsn
  ];

  for (var i = 0; i < endpoints.length; i++) {
    try {
      var res = await client.get(endpoints[i]);
      var data = res.data;
      if (data && (data.data || data.siswa)) {
        return data.data || data.siswa;
      } else if (Array.isArray(data)) {
        return data; // kadang langsung array
      }
    } catch (e) {
      // abaikan error, coba mirror berikutnya
    }
  }
  return null;
};

// ===== ROUTER =====
switch (String(command || '').toLowerCase()) {

case 'ceksekolah':
case 'npsn': {
  var npsn = String(q || '').trim().replace(/[^0-9]/g, '');
  
  if (!npsn || npsn.length !== 8) {
    await Reply('❌ Format NPSN salah. Harus 8 digit angka.\\nContoh: ' + prefix + 'ceksekolah 20512345');
    return true;
  }

  await Reply('⏳ Mencari data untuk NPSN ' + npsn + '...');
  var dataSiswa = await getSiswaByNpsn(npsn);

  if (!dataSiswa || dataSiswa.length === 0) {
    await Reply('❌ Data tidak ditemukan. Pastikan NPSN benar atau server Dapodik sedang maintenance.');
    return true;
  }

  var msg = '*🏫 DATA SISWA DITEMUKAN*\\n';
  msg += 'NPSN: ' + npsn + '\\n';
  msg += 'Total: ' + dataSiswa.length + ' siswa\\n';
  msg += '━━━━━━━━━━━━━━━━\\n';

  // Limit tampilan di chat biar gak kena spam-block WA
  var limit = Math.min(dataSiswa.length, 15);
  for (var i = 0; i < limit; i++) {
    var s = dataSiswa[i];
    var nama = s.nama || s.nama_siswa || s.nama_lengkap || '-';
    var nisn = s.nisn || '-';
    var nik = s.nik || '-';
    var kelas = s.kelas || s.rombel || s.tingkat || '-';
    var jk = s.jk || s.jenis_kelamin || '-';
    var tgl = s.tanggal_lahir || s.tgl_lahir || '-';
    
    msg += '*' + (i + 1) + '. ' + nama + '*\\n';
    msg += '• NISN: ' + nisn + '\\n';
    msg += '• NIK: ' + nik + '\\n';
    msg += '• Kelas: ' + kelas + '\\n';
    msg += '• JK: ' + jk + '\\n';
    msg += '• TTL: ' + tgl + '\\n';
    msg += '────────────────\\n';
  }

  if (dataSiswa.length > 15) {
    msg += '\\n... dan ' + (dataSiswa.length - 15) + ' siswa lainnya.\\n';
    msg += '💡 Ketik *' + prefix + 'exportnpsn ' + npsn + '* untuk download semua data (CSV).';
  }

  await conn.sendMessage(m.chat, { text: msg }, { quoted: m });
  return true;
}

case 'exportnpsn': {
  var npsnExp = String(q || '').trim().replace(/[^0-9]/g, '');
  
  if (!npsnExp || npsnExp.length !== 8) {
    await Reply('❌ Format NPSN salah. Contoh: ' + prefix + 'exportnpsn 20512345');
    return true;
  }

  await Reply('⏳ Menarik data & membuat file CSV...');
  var dataExp = await getSiswaByNpsn(npsnExp);

  if (!dataExp || dataExp.length === 0) {
    await Reply('❌ Data tidak ditemukan.');
    return true;
  }

  // Build CSV
  var csv = 'NAMA,NISN,NIK,KELAS,JK,TGL_LAHIR\\n';
  for (var j = 0; j < dataExp.length; j++) {
    var e = dataExp[j];
    var enama = (e.nama || e.nama_siswa || '-').replace(/,/g, ' ');
    var enisn = e.nisn || '-';
    var enik = e.nik || '-';
    var ekelas = e.kelas || e.rombel || '-';
    var ejk = e.jk || e.jenis_kelamin || '-';
    var etgl = e.tanggal_lahir || e.tgl_lahir || '-';
    
    csv += enama + ',' + enisn + ',' + enik + ',' + ekelas + ',' + ejk + ',' + etgl + '\\n';
  }

  // Tulis ke temp file
  var tmpPath = pathValue.join(osValue.tmpdir(), 'dapo_' + npsnExp + '_' + Date.now() + '.csv');
  fsValue.writeFileSync(tmpPath, csv, 'utf8');

  // Kirim dokumen
  try {
    await conn.sendMessage(m.chat, {
      document: fsValue.readFileSync(tmpPath),
      mimetype: 'text/csv',
      fileName: 'Data_Siswa_' + npsnExp + '.csv',
      caption: '✅ Berhasil export ' + dataExp.length + ' data siswa.'
    }, { quoted: m });
  } finally {
    // Hapus temp file
    if (fsValue.existsSync(tmpPath)) fsValue.unlinkSync(tmpPath);
  }

  return true;
}

default:
  return false;
}
`;

export default createLegacyCommandPlugin({
  name: 'command:ceksekolah',
  commands: ['ceksekolah'],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});