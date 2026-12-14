import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "exitrpg":
{

      global.db.erpg[m.sender].rpg = false
      let joinedrpg = \`*GAME RPG EXIT*\\n\\nKamu telah exit RPG-Game, sekarang kamu tidak dapat menggunakan command RPG\`
      await conn.sendMessage(m.chat, {
        text: joinedrpg,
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
            title: "RPG-GAME EXIT",
            body: '-',
            thumbnailUrl: "https://telegra.ph/file/1c66154afd9707a84a4a3-1428c0a054c1effa10.jpg",
            sourceUrl: "-",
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
  name: "command:exitrpg",
  commands: ["exitrpg"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
