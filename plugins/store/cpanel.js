import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cpanel":
{
  let pe = \`\${greeting()} \${pushname}, perkenalkan saya adalah bot Whatsapp yang diciptakan oleh *XnalzNotDev*, bertujuan untuk membantu anda

╔─═⪩ 『 \\\`Xeryuu-Md\\\` 』
> 彡 Name Bot » Xeryuu-Md V18 × Sendrich 🍁
> 彡 Developer » XnalzNotDev 🍃
> 彡 Version » 18.0 ✨
> 彡 Language » JavaScript 🌎
> 彡 RunTime » \${runtime(process.uptime())} 💫
> 彡 *Feature* » Multy&Bug 🌟
> 彡 *StatusScriptz*  » buyVip/buyer 🎋
╚─═─═─═─═─═─═⪩

╭━〔 CPANEL SERVER 1 〕━

 .5gb1 < username >
 .6gb1 < username >
 .7gb1 < username >
 .8gb1 < username >
 .9gb1 < username >
 .10gb1 < username >
 .unli1 < username >
╰━━━━━━━━━━━━━━━

╭━〔 CPANEL SERVER 2 〕━
 .1gb-v2 < username >
 .2gb-v2 < username >
 .3gb-v2 < username >
 .4gb-v2 < username >
 .5gb-v2 < username >
 .6gb-v2 < username >
 .7gb-v2 < username >
 .8gb-v2 < username >
 .9gb-v2 < username >
 .10gb-v2 < username >
 .unli-v2 < username >
╰━━━━━━━━━━━━━━━━

╭━〔 CPANEL MANAGEMENT 〕━
 .listpanel < button >
 .delpanel < button >
 .cadmin < username >
 .deladmin < button >
 .listserver < serverpanel >
 .addpremium < akses >
 .addowner < akses >
╰━━━━━━━━━━━━━━━━

 \`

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

title: pe,
footer: "> \`𝐜𝐫𝐞𝐚𝐭𝐞𝐝 𝐛𝐲: 𝐗𝐧𝐚𝐥𝐳𝐍𝐨𝐭𝐃𝐞𝐯\`",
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
display_text: "BACK MENU",
id: \`\${prefix}menu\`
})
}
]
}
}
}, { quoted: lol })
await conn.sendMessage(m.chat, {
    audio: readProjectAsset('media/menu2.mp3'),
    mimetype: 'audio/mp4',
    ptt: true
}, { quoted: qtoko })

const cpanelAudioFiles = ['menu.mp3', 'menu2.mp3', 'menu3.mp3', 'menu5.mp3'];
const cpanelAudioFile = cpanelAudioFiles[Math.floor(Math.random() * cpanelAudioFiles.length)];
await conn.sendMessage(m.chat, {
    audio: readProjectAsset(projectPath('media', cpanelAudioFile)),
    mimetype: 'audio/mpeg',
    ptt: true
}, { quoted: m })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cpanel",
  commands: ["cpanel"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
