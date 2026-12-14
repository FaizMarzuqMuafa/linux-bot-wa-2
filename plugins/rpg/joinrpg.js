import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "joinrpg":
{

      if (global.db.erpg[m.sender].rpg) return replyV1(\`Kamu Telah Join Sebelumnya\`)
      global.db.erpg[m.sender].rpg = true
      let joinedrpg = \`*GAME RPG STARTED*\\n\\nKamu telah login RPG-Game, sekarang kamu dapat menggunakan command RPG\`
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
            title: "RPG-GAME (Pirate Adventure)",
            body: 'Pirate adventure in search of riches',
            thumbnailUrl: "https://telegra.ph/file/d661d7829411b8bff9f5f.jpg",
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
  name: "command:joinrpg",
  commands: ["joinrpg"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
