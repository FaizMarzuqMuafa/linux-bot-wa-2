import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
switch (String(command || '').toLowerCase()) {
case "sange": {
  if (!m.isGroup) {
    await replyV1(mess.group || 'Command ini hanya bisa digunakan di grup.');
    return true;
  }

  // Pastikan participants ada. Kalau gak ada di ctx, coba ambil dari metadata m
  var groupParticipants = (typeof participants !== 'undefined' && participants) 
    ? participants 
    : (m.metadata && m.metadata.participants ? m.metadata.participants : []);

  // Ambil JID (kadang namanya 'jid', kadang 'id' tergantung versi Baileys)
  var member = groupParticipants
    .map(function(u) { return u.jid || u.id; })
    .filter(function(v) { return v && v !== conn.user.jid; });

  if (member.length === 0) {
    await replyV1('❌ Tidak ada member lain di grup ini.');
    return true;
  }

  var org = member[Math.floor(Math.random() * member.length)];
  
  // Safety check terakhir
  if (!org) {
    await replyV1('❌ Gagal mengambil data member acak.');
    return true;
  }

  await conn.sendMessage(m.chat, {
    text: 'Anak ' + command + ' di sini adalah @' + org.split('@')[0],
    mentions: [org]
  }, {
    quoted: m
  });

  return true;
}
default:
  return false;
}
`;

export default createLegacyCommandPlugin({
  name: "command:sange",
  commands: ["sange"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});