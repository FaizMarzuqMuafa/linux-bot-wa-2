

import * as chalkModule from 'chalk';

const chalk = chalkModule.default ?? chalkModule;
const PembuatWarna = chalkModule.Chalk || chalk.Chalk || chalk.Instance;
const warna = PembuatWarna ? new PembuatWarna({ level: 3 }) : chalk;
const latar = '#0a0a0a';
const lebarKotak = 45;

const hijau = teks => warna.bgHex(latar).hex('#00ff00')(teks);
const ungu = teks => warna.bgHex(latar).hex('#ff00ff')(teks);
const biru = teks => warna.bgHex(latar).hex('#00ffff')(teks);
const kuning = teks => warna.bgHex(latar).hex('#ffff00')(teks);
const putih = teks => warna.bgHex(latar).hex('#ffffff')(teks);
const merah = teks => warna.bgHex(latar).hex('#ff3355')(teks);

function teksGlitch(teks) {
  return warna.bgHex(latar).hex('#00ffff').bold(teks) + warna.bgHex(latar).hex('#ff00ff')('_');
}

function ringkas(teks, batas = 80) {
  const rapi = String(teks ?? '').replace(/\s+/g, ' ').trim();
  return rapi.length > batas ? `${rapi.slice(0, batas)}…` : rapi;
}

function nomorDariJid(jid) {
  return String(jid || '').split(':')[0].split('@')[0];
}

function waktuSekarang() {
  const zona = global.timezone || 'Asia/Jakarta';
  try {
    return new Date().toLocaleString('id-ID', { timeZone: zona, hour12: false });
  } catch {
    return new Date().toLocaleString();
  }
}

function cetak(baris) {
  process.stdout.write(`${baris.join('\n')}\n`);
}

export function logPesanAktif() {
  return global.runtimeConfig?.tampilkanLogPesan !== false;
}

export function catatPesanMasuk(m) {
  if (!logPesanAktif() || !m || m.fromMe) return;

  const namaGrup = m.isGroup ? m.metadata?.subject || 'Grup tanpa nama' : null;
  const entri = [
    ['🕐', 'TIMESTAMP', waktuSekarang()],
    ['📡', 'CONTENT', ringkas(m.text || m.body) || `[${m.mtype || 'tanpa teks'}]`],
    ['👤', 'USER', m.pushName || 'Tanpa nama'],
    ['🔢', 'JID', nomorDariJid(m.sender)],
    ...(m.isGroup ? [['👥', 'GROUP', ringkas(namaGrup, 40)], ['🔗', 'GROUP_ID', m.chat]] : [['💬', 'CHAT', 'Pribadi']])
  ];

  cetak([
    hijau('┌───────────────── 🄼🄴🅂🅂🄰🄶🄴 ─────────────────┐'),
    ungu(`   ⚡ ${teksGlitch('INCOMING TRANSMISSION')}`),
    biru(`├${'─'.repeat(lebarKotak)}┤`),
    ...entri.map(([ikon, label, nilai]) => kuning(`   ${ikon} `) + hijau(`${label}:`) + putih(` ${nilai}`)),
    hijau(`└${'─'.repeat(lebarKotak)}┘`),
    ''
  ]);
}

export function catatPesanDiblokir(alasan, chat, isiPesan) {
  if (!logPesanAktif()) return;
  cetak([
    merah('┌──────────────── 🅱🅻🅾🅲🅺🅴🅳 ────────────────┐'),
    kuning('   ⛔ ') + merah(`${alasan}`),
    kuning('   💬 ') + hijau('CHAT:') + putih(` ${chat}`),
    kuning('   📡 ') + hijau('CONTENT:') + putih(` ${ringkas(isiPesan, 60)}`),
    merah(`└${'─'.repeat(lebarKotak)}┘`),
    ''
  ]);
}
