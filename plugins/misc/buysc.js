import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "buysc":
{
    let buy = \`
╔─═⪩ 『 \\\`Xeryuu-Md\\\` 』
> 彡 Name Bot » Xeryuu-Md V18 × Sendrich 🍁
> 彡 Developer » XnalzNotDev 🍃
> 彡 Version » 18.0 ✨
> 彡 Language » JavaScript 🌎
> 彡 RunTime » \${runtime(process.uptime())} 💫
> 彡 *Feature* » Multy&Bug 🌟
> 彡 *StatusScriptz*  » buyVip/buyer 🎋
╚─═─═─═─═─═─═⪩

-- 💸 *Script For Sale*
───────────────────
\\\`HARGA SC : 35k\\\`
───────────────────
彡 Name SC : Xeryuu-Md V18 × Sendrich
彡 Version SC : *V18.0.0*
彡 Feature : MD X TOPUP
彡 Main : Whatsapp

*Contact Developer:*
彡 *https://wa.me//6283116282076*
彡 *https://t.me/XnalzNotDev*
彡 *https://t.me/XnalzNotDev*
> semua informasi script bisa hubungi contact diatas jangan dibuat spam atau chat yang ga penting
───────────────────
\`
    await conn.sendMessage(m.chat, {
    interactiveMessage: {
        title: buy,
        footer: "> \\\`ᴄʀᴇᴀᴛᴇᴅ 𝐛𝐲: 𝐗𝐧𝐚𝐥𝐳𝐍𝐨𝐭𝐃𝐞𝐯\\\`",
        thumbnail: "https://files.catbox.moe/7ch0i4.jpg",
        nativeFlowMessage: {
            messageParamsJson: JSON.stringify({
                limited_time_offer: {
                    text: "Xeryuu-Md V18 × Sendrich",
                    url: "https://wa.me/6283116282076",
                    copy_code: "35.000 IDR",
                    expiration_time: Date.now() * 999
                }
            }),
            buttons: [
                {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                        display_text: "HUBUNGI DEVELOPER",
                        id: \`\${prefix}owner\`
                    })
                }
            ]
        }
    }
}, { quoted: lol })
await conn.sendMessage(m.chat, {
    audio: readProjectAsset('media/buy.mp3'),
    mimetype: 'audio/mp4',
    ptt: true
}, { quoted: qtoko })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:buysc",
  commands: ["buysc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
