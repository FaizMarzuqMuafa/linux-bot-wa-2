import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "editingmenu":
{
  let caption = \`halo @\${pushname}, perkenalkan saya adalah bot Whatsapp yang diciptakan oleh *XnalzNotDev*, bertujuan untuk membantu anda, gunakan bot ini dengan bijak karena tanggung jawab ada di pengguna 🙏
\`

const randomThumb = thumbnails[Math.floor(Math.random() * thumbnails.length)]
await conn.sendMessage(m.chat, {
interactiveMessage: {

contextInfo: {
forwardingScore: 999,
isForwarded: true,
forwardedNewsletterMessageInfo: {
newsletterName: "$ cd ./root/¡χηαℓz¿ 彡",
newsletterJid: "120363426041078526@newsletter",
serverMessageId: 1
}
},

title: caption,

footer: \`
╔─═⪩ 『 \\\`Xeryuu-Md\\\` 』
> 彡 Name Bot » Xeryuu-Md V18 × Sendrich 🍁
> 彡 Developer » XnalzNotDev 🍃
> 彡 Version » 18.0 ✨
> 彡 Language » JavaScript 🌎
> 彡 RunTime » \${runtime(process.uptime())} 💫
> 彡 *Feature* » Multy&Bug 🌟
> 彡 *StatusScriptz*  » buyVip/buyer 🎋
╚─═─═─═─═─═─═⪩

\\\`乂 𝐞 𝐝 𝐢 𝐭 𝐢 𝐧 𝐠 - 𝐦 𝐞 𝐧 𝐮 乂\\\`
 ⪩ .putihkan
 ⪩ .hitamkan
 ⪩ .edit
 ⪩ .tobersama
 ⪩ .toblonde
 ⪩ .tobotak
 ⪩ .tohijab
 ⪩ .tomekah
 ⪩ .tomirror
 ⪩ .tovintage
 ⪩ .toanime
 ⪩ .tofigura
 ⪩ .tovigurav2
 ⪩ .tofigurav3
 ⪩ .tobabi
 ⪩ .tobrewok
 ⪩ .tochibi
 ⪩ .todpr
 ⪩ .toghibli
 ⪩ .tojepang
 ⪩ .tokacamata
 ⪩ .tolego
 ⪩ .tomaya
 ⪩ .tomoai
 ⪩ .toreal
 ⪩ .tosdmtinggi
 ⪩ .tosatan
 ⪩ .tosad
 ⪩ .tosexy
 ⪩ .tobugil
\`,

thumbnail: randomThumb,

nativeFlowMessage: {
messageParamsJson: JSON.stringify({
limited_time_offer: {
text: "'XNALZNOTDEV'",
url: "https://wa.me/6283116282076",
copy_code: "𝐬𝐜𝐫𝐢𝐩𝐭 𝐛𝐲 𝐱𝐧𝐚𝐥𝐳𝐧𝐨𝐭𝐝𝐞𝐯",
expiration_time: Date.now() * 999
}
}),

buttons: [
{
name: "quick_reply",
buttonParamsJson: JSON.stringify({
display_text: "All Fitur",
id: \`\${prefix}allmenu\`
})
},
{
name: "quick_reply",
buttonParamsJson: JSON.stringify({
display_text: "⌞愛⌝ Back Menu",
id: \`\${prefix}menu\`
})
}
]
}

}
}, { quoted: lol })
  await conn.sendMessage(m.chat, {
    audio: readProjectAsset('media/menu.mp3'),
    mimetype: 'audio/mp4',
    ptt: true
  }, { quoted: qtoko })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:editingmenu",
  commands: ["editingmenu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
