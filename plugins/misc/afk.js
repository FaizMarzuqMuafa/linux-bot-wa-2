import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
const afkDuration = (milliseconds) => {
  const total = Math.max(0, Math.floor(Number(milliseconds || 0) / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [days ? days + ' hari' : '', hours ? hours + ' jam' : '', minutes ? minutes + ' menit' : '', (!days && !hours && !minutes) ? seconds + ' detik' : '']
    .filter(Boolean).join(' ');
};
const afkRows = Array.isArray(_afk) ? _afk : [];
const afkIndex = afkRows.findIndex(entry => entry?.id === m.sender);
const afkSave = () => fs.writeFileSync(projectPath('library', 'database', 'user.json'), JSON.stringify(afkRows, null, 2));
const afkMention = '@' + String(m.sender || '').split('@')[0];

if (String(command || '').toLowerCase() === 'afk') {
  if (!m.isGroup) return replyV1('💤 *MODE AFK*\\nGunakan command ini di dalam grup.');
  if (afkIndex !== -1) {
    const current = afkRows[afkIndex];
    return replyV1([
      '💤 *STATUS AFK*',
      'Status : SUDAH AKTIF',
      'Alasan : ' + (current.reason || 'Tidak dicantumkan'),
      'Durasi : ' + afkDuration(Date.now() - Number(current.time || Date.now())),
      '',
      'Gunakan .unafk untuk mengakhiri status AFK.'
    ].join('\\n'), { mentions: [m.sender] });
  }

  const reason = String(text || '').trim().slice(0, 200) || 'Sedang tidak tersedia.';
  const startedAt = Date.now();
  afkRows.push({ id: m.sender, time: startedAt, reason });
  afkSave();
  return replyV1([
    '💤 *MODE AFK DIAKTIFKAN*',
    'Pengguna : ' + afkMention,
    'Status  : SEDANG AFK',
    'Alasan  : ' + reason,
    'Mulai   : ' + new Date(startedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
    '',
    'Pemberitahuan akan dikirim saat anggota grup menandai atau membalas pesanmu.',
    'Ketik .unafk saat sudah kembali.'
  ].join('\\n'), { mentions: [m.sender] });
}
`;

export default createLegacyCommandPlugin({
  name: 'command:afk',
  commands: ['afk'],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
