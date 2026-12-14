import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "developer":
{
  let dev = \`\\\`\\\`\\\`👨‍💻Script ini dikembangkan oleh XnalzNotDev, seorang pembelajar coding asal Jawa barat yang berfokus pada pengembangan bot WhatsApp dengan berbagai fitur..\\\`\\\`\\\`\`

  await conn.sendMessage(m.chat, {
    interactiveMessage: {
        title: dev,
        footer: "> \\\`ᴄʀᴇᴀᴛᴇᴅ 𝐛𝐲: 𝐗𝐧𝐚𝐥𝐳𝐍𝐨𝐭𝐃𝐞𝐯\\\`",
        thumbnail: "https://files.catbox.moe/7ch0i4.jpg",
        nativeFlowMessage: {
            messageParamsJson: JSON.stringify({
                limited_time_offer: {
                    text: "⌞愛⌝ Developer Info ⛈️",
                    url: "https://wa.me/6283116282076",
                    copy_code: "XNALZNOTDEV",
                    expiration_time: Date.now() * 999
                }
            }),
            buttons: [
                {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                        display_text: "CONTACT DEVELOPER",
                        id: \`\${prefix}owner\`
                    })
                },
                {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                    display_text: "⌞愛⌝ Back Menu ⛈️",
                    id: \`\${prefix}menu\`
                    })
                }
            ]
        }
    }
}, { quoted: seto })
  await conn.sendMessage(m.chat, {
    audio: readProjectAsset('media/dev.mp3'),
    mimetype: 'audio/mp4',
    ptt: true
  }, { quoted: m })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:developer",
  commands: ["developer"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
