import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "rampok":
{

      if (!m.isGroup) return replyV1(mess.group || 'Command ini hanya bisa digunakan di grup.')
      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (global.db.erpg[m.sender].stamina < 1) return replyV1(\`Kamu Lemah, stamina kamu \${global.db.erpg[m.sender].stamina}%\\n\\nKetik _.heal_\`)
      let hasil = (Math.floor(Math.random() * 5000))
      let users = m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
      if (!m.mentionedJid[0] && !m.quoted && !text) return replyV1(\`*Tag/Reply Target!*\\n\\nContoh :\\n\${command} @0\`)
      if (users == m.sender) return replyV1("Gak bisa ngerampok diri sendiri")
      let waktuu = await clockString(new Date() - global.db.erpg[m.sender].lastrampok)
      if (new Date() - global.db.erpg[m.sender].lastrampok < 3600000) return replyV1(\`Kamu Baru Saja \${command}, \${waktuu} Yang Lalu, Tunggu Lagi Setelah selesai.\`)
      if (db.users[users].saldo < 5000) return replyV1("Target kismin")
      db.users[users].saldo -= hasil * 1
      db.users[m.sender].saldo += hasil * 1
      global.db.erpg[m.sender].lastrampok = new Date * 1
      await replyV1(\`Target Berhasil Dirampok Dan Mendapatkan Rp \${hasil}\`)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:rampok",
  commands: ["rampok"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
