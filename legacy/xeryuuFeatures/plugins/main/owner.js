/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
module.exports = {
  name: 'owner', alias: ['creator', 'links', 'kontak'], category: 'main', noReg: true, noLimit: true, desc: 'Kontak owner, website, grup, saluran, donasi',
  run: async ({ sock, m, reply }) => {
    const O = global.ownerInfo, L = global.links, botname = global.settingsDefault.botname
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${O.name}\nORG:${botname}\nTEL;type=CELL;type=VOICE;waid=${O.number}:+${O.number}\nEND:VCARD`
    await sock.sendMessage(m.chat, { contacts: { displayName: O.name, contacts: [{ vcard }] } }, { quoted: m })
    const text = `*INFORMASI OWNER*\n\n  Nama     : ${O.name}\n  WhatsApp : ${O.display}\n  DANA     : ${O.dana}\n  Website  : ${L.website}\n  Grup     : ${L.group}\n  Saluran  : ${L.channel}\n  Saweria  : ${L.saweria}\n\n_Dukungan kamu membantu ${botname} terus berkembang._`
    try {
      const ui = require('../../lib/menuui'); const image = await ui.linksCard(botname)
      await ui.sendInteractive(sock, m, { image }, text, global.settingsDefault.footer)
    } catch (e) { console.log('[owner]', e.message); reply(text) }
  },
}
