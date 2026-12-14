import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tqto":
{
  let koko = \`
╭━━〔  愛 𝐓𝐡𝐚𝐧𝐤𝐬 𝐓𝐨 愛 〕━━⬣
┃☇ Xnalz \\\`Developer\\\`
┃☇ Orang Tua \\\`My Support\\\`
┃☇ Vioo \\\`My Support\\\`
┃☇ Hakim \\\`Penyedia Game\\\`
┃☇ Feli \\\`Penyedia 2 Ide\\\`
┃☇ Jaduk \\\`Penyedia Game\\\`
┃☇ Putztizii \\\`Support\\\`
┃☇ Setto \\\`Penyedia Base\\\`
┃☇ Ikyy \\\`My Support\\\`
╰━━━━━━━━━━━━━━━━━━⬣

> terimakasih untuk semua yang teman" saya dan pasangan saya serta yang tertera maupun tidak tertera, bagi saya kalian adalah support saya\`

await conn.sendMessage(m.chat, {
    interactiveMessage: {
        title: koko,
        footer: "> \\\`𝐛𝐲: 𝐗𝐧𝐚𝐥𝐳𝐍𝐨𝐭𝐃𝐞𝐯\\\`",
        thumbnail: "https://files.catbox.moe/7ch0i4.jpg",
        nativeFlowMessage: {
            messageParamsJson: JSON.stringify({
                limited_time_offer: {
                    text: "[ MY SUPPORT ]",
                    url: "https://wa.me/6283116282076",
                    copy_code: "support xnalz",
                    expiration_time: Date.now() * 999
                }
            }),
            buttons: [
                {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                        display_text: "Contact Developer",
                        id: \`\${prefix}owner\`
                    })
                }
            ]
        }
    }
}, { quoted: qtoko })
await conn.sendMessage(m.chat, {
    audio: readProjectAsset('media/tq.mp3'),
    mimetype: 'audio/mp4',
    ptt: true
  }, { quoted: m })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tqto",
  commands: ["tqto"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
