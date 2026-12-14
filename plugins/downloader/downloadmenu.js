import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "downloadmenu":
{
  let caption = \`halo @\${pushname}, perkenalkan saya adalah bot Whatsapp yang diciptakan oleh *XnalzNotDev*, bertujuan untuk membantu anda, gunakan bot ini dengan bijak karena tanggung jawab ada di pengguna 🙏

\\\`ABOUT SCRIPT\\\`
 彡 *Name Bot* » Xeryuu-Md V18 × Sendrich
 彡 *Developer* » *XnalzNotDev*
 彡 *Version* » 18.0
 彡 *Language* » JavaScript
 彡 *RunTime* » \${runtime(process.uptime())}
 彡 *Feature* » Multy & Tools
 彡 *Status Script* » buyVip/buyer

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
\\\`乂 𝐝 𝐨 𝐰 𝐧 𝐥 𝐨 𝐚 𝐝 - 𝐦 𝐞 𝐧 𝐮 乂\\\`
 \\\`🎬 乂 𝐯 𝐢 𝐝 𝐞 𝐨 - 𝐩 𝐥 𝐚 𝐭 𝐟 𝐨 𝐫 𝐦 乂\\\`
 ⪩ .youtube
 ⪩ .twitter
 ⪩ .bilibili
 ⪩ .dailymotion
 ⪩ .vimeo
 ⪩ .rumble
 ⪩ .bitchute
 ⪩ .streamable
 ⪩ .febspot
 ⪩ .cted

\\\`📱 乂 𝐬 𝐨 𝐜 𝐢 𝐚 𝐥 - 𝐦 𝐞 𝐝 𝐢 𝐚 乂\\\`
 ⪩ .capcut
 ⪩ .capcutdl *<link CapCut>*
 ⪩ .teraboxdl *<link Terabox>*
 ⪩ .twittervid *<link Twitter/X>*
 ⪩ .instagram
 ⪩ .ttfoto *<link postingan foto TikTok>*
 ⪩ .tiktokscroll *<keyword opsional>*
 ⪩ .tiktokscrollhtml *<keyword opsional>*\n ⪩ .tiktok
 ⪩ .douyin
 ⪩ .threads
 ⪩ .kuaishou
 ⪩ .reddit
 ⪩ .snapchat
 ⪩ .linkedin
 ⪩ .tumblr
 ⪩ .telegram
 ⪩ .sharechat
 ⪩ .likee
 ⪩ .bluesky

\\\`🖼 乂 𝐢 𝐦 𝐚 𝐠 𝐞 / 𝐠 𝐢 𝐟 乂\\\`
 ⪩ .pinterest
 ⪩ .imgur
 ⪩ .ifunny
 ⪩ .9gag

\\\`🌏 乂 𝐜 𝐡 𝐢 𝐧 𝐚 - 𝐩 𝐥 𝐚 𝐭 𝐟 𝐨 𝐫 𝐦 乂\\\`
 ⪩ .xiaohongshu
 ⪩ .ixigua
 ⪩ .weibo
 ⪩ .miaopai
 ⪩ .meipai
 ⪩ .xiaoying
 ⪩ .yingke
 ⪩ .sina
 ⪩ .sohutv

\\\`🎵 乂 𝐦 𝐮 𝐬 𝐢 𝐜 乂\\\`
 ⪩ .soundcloud
 ⪩ .mixcloud
 ⪩ .spotify
 ⪩ .rspotify (Rich Spotify)
 ⪩ .zingmp3
 ⪩ .bandcamp
 ⪩ .applemusic

\\\`📦 乂 𝐟 𝐢 𝐥 𝐞 / 𝐥 𝐢 𝐧 𝐤 - 𝐫 𝐞 𝐬 𝐨 𝐥 𝐯 𝐞 𝐫 乂\\\`
 ⪩ .terabox
 ⪩ .sfile
 ⪩ .safelinku
 ⪩ .sub2unlock
 ⪩ .rekonise
 ⪩ .unshorten
 ⪩ .scrapr <url> (deteksi otomatis)

\\\`🎨 乂 𝐩 𝐥 𝐚 𝐭 𝐟 𝐨 𝐫 𝐦 - 𝐭 𝐚 𝐦 𝐛 𝐚 𝐡 𝐚 𝐧 乂\\\`
 ⪩ .pixiv
 ⪩ .rednote

\\\`🔞 乂 𝐚 𝐝 𝐮 𝐥 𝐭 乂\\\`
 ⪩ .pornbox
 ⪩ .xvideos
 ⪩ .xnxx

\\\`⚙️ 乂 𝐨 𝐭 𝐡 𝐞 𝐫 乂\\\`
 ⪩ .qq
 ⪩ .espn
 ⪩ .imdb
 ⪩ .izlesene
 ⪩ .hipi
 ⪩ .getstickerpack
 ⪩ .download
 ⪩ .aio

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
  name: "command:downloadmenu",
  commands: ["downloadmenu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
