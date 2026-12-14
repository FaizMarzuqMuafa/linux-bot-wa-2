const path = require('path');
const fs = require('fs');
const USER_FILE = path.resolve(__dirname, '../../../../library/database/user.json');

function duration(ms) {
  const total = Math.max(0, Math.floor(Number(ms || 0) / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [days ? days + ' hari' : '', hours ? hours + ' jam' : '', minutes ? minutes + ' menit' : '', (!days && !hours && !minutes) ? seconds + ' detik' : '']
    .filter(Boolean).join(' ');
}

module.exports = {
  name: 'afk',
  menu: ['afk', 'unafk', 'listafk'],
  alias: ['unafk', 'listafk', 'dafkar'],
  category: 'main',
  desc: 'Tandai status AFK, akhiri status, dan lihat anggota yang sedang AFK.',
  run: async (ctx) => {
    const legacy = ctx.__xeryuuLegacyEnv || {};
    const rows = Array.isArray(legacy._afk) ? legacy._afk : [];
    const save = () => {
      fs.mkdirSync(path.dirname(USER_FILE), { recursive: true });
      fs.writeFileSync(USER_FILE, JSON.stringify(rows, null, 2));
    };
    const sender = String(ctx.m?.sender || '');
    const senderTag = '@' + sender.split('@')[0];
    const command = String(ctx.command || '').toLowerCase();
    const replyV1 = legacy.replyV1 || ctx.reply;
    const reply = (text, options = {}) => typeof replyV1 === 'function' ? replyV1(text, options) : ctx.reply(text);
    const index = rows.findIndex(entry => entry?.id === sender);

    if (!ctx.isGroup) return reply('💤 *MODE AFK*\nGunakan command ini di dalam grup.');

    if (command === 'unafk') {
      if (index < 0) return reply('✅ *STATUS AFK*\nKamu tidak sedang AFK.');
      const [ended] = rows.splice(index, 1);
      save();
      return reply([
        '✅ *SELAMAT DATANG KEMBALI*',
        'Pengguna : ' + senderTag,
        'Status  : SUDAH AKTIF',
        'Durasi  : ' + duration(Date.now() - Number(ended.time || Date.now())),
        'Alasan  : ' + (ended.reason || 'Tidak dicantumkan'),
        'Selesai : ' + new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
        '',
        'Status AFK sudah dihapus. Kamu kembali menerima interaksi seperti biasa.'
      ].join('\n'), { mentions: [sender] });
    }

    if (command === 'listafk' || command === 'dafkar') {
      if (!rows.length) return reply('╭─〔 📋 DAFTAR ANGGOTA AFK 〕\n│ Saat ini tidak ada anggota yang sedang AFK.\n╰────────────────');
      const sorted = [...rows].sort((a, b) => Number(a.time || 0) - Number(b.time || 0));
      const details = sorted.map((entry, i) => [
        String(i + 1) + '. @' + String(entry.id || '').split('@')[0],
        '   ├ Alasan : ' + (entry.reason || 'Tidak dicantumkan'),
        '   └ Durasi : ' + duration(Date.now() - Number(entry.time || Date.now()))
      ].join('\n'));
      return reply([
        '╭─〔 📋 DAFTAR ANGGOTA AFK 〕',
        '│ Total : ' + sorted.length + ' anggota',
        '╟────────────────',
        ...details,
        '╰────────────────',
        'Gunakan .unafk untuk menghapus status AFK milikmu.'
      ].join('\n'), { mentions: sorted.map(entry => entry.id).filter(Boolean) });
    }

    return false;
  }
};
