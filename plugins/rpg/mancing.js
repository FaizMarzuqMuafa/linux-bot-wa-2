import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mancing":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (global.db.erpg[m.sender].stamina < 1) return replyV1('Stamina Lemah, Silahkan Sembuhkan Menggunakan Ramuan/Makanan')
      let ikan = await randomNomor(0, 20)
      let ikangurita = await randomNomor(0, 15)
      let ikancumi = await randomNomor(0, 13)
      let ikanbuntal = await randomNomor(0, 20)
      let ikanlobster = await randomNomor(0, 30)
      let ikanhiu = await randomNomor(0, 2)
      global.db.erpg[m.sender].ikan += ikan
      global.db.erpg[m.sender].gurita += ikangurita
      global.db.erpg[m.sender].cumi += ikancumi
      global.db.erpg[m.sender].buntal += ikanbuntal
      global.db.erpg[m.sender].lobster += ikanlobster
      global.db.erpg[m.sender].hiu += ikanhiu
      global.db.erpg[m.sender].darahuser -= 20
      let thum = ["https://telegra.ph/file/9b1f618a826fe7b3bed3e.jpg", "https://telegra.ph/file/2e772e9732c88e153e812.jpg", "https://telegra.ph/file/872b36a0dd7b6843f24da.jpg", "https://telegra.ph/file/562adf3d43cde4d355e76.jpg", "https://telegra.ph/file/7d641d46e96e9aace01dd.jpg"]
      let thumn = await pickRandom(thum)
      let {
        key
      } = await conn.sendMessage(m.chat, {
        text: 'Sedang Memancing...'
      }, {
        quoted: qtoko
      })
      await sleep(5000)
      await conn.sendMessage(m.chat, {
        text: \`Memperoleh Hasil...\`,
        edit: key
      });
      await sleep(5000)
      let txt = \`--------- » *MEMANCING* « ---------

Berhasil mendapatkan :
  \${vircion} • ikan: \${ikan}
  \${vircion} • gurita: \${ikangurita}
  \${vircion} • cumi: \${ikancumi}
  \${vircion} • buntal: \${ikanbuntal}
  \${vircion} • lobster: \${ikanlobster}
  \${vircion} • hiu: \${ikanhiu}

_Stamina berkurang -20_\`
      conn.sendMessage(m.chat, {
        text: txt,
        contextInfo: {
          mentionedJid: [m.sender],
          forwardingScore: 9999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterJid: null + "@newsletter",
            serverMessageId: null,
            newsletterName: \`\${global.botname}\`
          },
          externalAdReply: {
            title: "RPG - FISHING",
            body: 'Looking for fish catch',
            thumbnailUrl: thumn,
            sourceUrl: "tes",
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, {
        quoted: qtoko
      })
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:mancing",
  commands: ["mancing"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
