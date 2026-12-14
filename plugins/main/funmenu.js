import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "funmenu":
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

\\\`😂 乂 𝐟 𝐮 𝐧 - 𝐰 𝐨 𝐫 𝐝 𝐬 乂\\\`
 ⪩ .bego
 ⪩ .goblok
 ⪩ .janda
 ⪩ .perawan
 ⪩ .babi
 ⪩ .tolol
 ⪩ .pekok
 ⪩ .jancok
 ⪩ .pinter
 ⪩ .pintar
 ⪩ .asu
 ⪩ .bodoh
 ⪩ .gay
 ⪩ .lesby
 ⪩ .bajingan
 ⪩ .jancok
 ⪩ .anjing
 ⪩ .anjg
 ⪩ .anjj
 ⪩ .anj
 ⪩ .ngentod
 ⪩ .ngentot
 ⪩ .monyet
 ⪩ .mastah
 ⪩ .newbie
 ⪩ .bangsat
 ⪩ .bangke
 ⪩ .sange
 ⪩ .sangean
 ⪩ .dakjal
 ⪩ .horny
 ⪩ .wibu
 ⪩ .puki
 ⪩ .puqi
 ⪩ .peak
 ⪩ .pantex
 ⪩ .pantek
 ⪩ .setan
 ⪩ .iblis
 ⪩ .cacat
 ⪩ .yatim
 ⪩ .piatu

\\\`🎲 乂 𝐟 𝐮 𝐧 - 𝐭 𝐨 𝐨 𝐥 𝐬 乂\\\`
 ⪩ .apakah
 ⪩ .bisakah
 ⪩ .kapankah
 ⪩ .bagaimanakah
 ⪩ .cekganteng
 ⪩ .cekcantik
 ⪩ .ceksifat
 ⪩ .cekhoby
 ⪩ .cekjodoh
 ⪩ .jodoh *<nama1|nama2>*
 ⪩ .kerangajaib
 ⪩ .coinflip
 ⪩ .8ball *<pertanyaan>*
 ⪩ .pujian *<nama/tag>*
 ⪩ .roast *<nama/tag>*
 ⪩ .pantun
 ⪩ .cekkhodam
 ⪩ .cekgila
 ⪩ .cekwaras
 ⪩ .jadian
 ⪩ .terima
 ⪩ .tolak
 ⪩ .putus
 ⪩ .cekpasangan
 ⪩ .wangy
 ⪩ .rate
 ⪩ .top
 ⪩ .math <ekspresi>
 ⪩ .fact
 ⪩ .pick <opsi1 | opsi2>
 ⪩ .soulmate <nama1 | nama2>
 ⪩ .fitnah <pesan target|pesan mu|nomor/tag target>
 ⪩ .can <pertanyaan>
 ⪩ .is <pertanyaan>
 ⪩ .when <pertanyaan>
 ⪩ .where <pertanyaan>
 ⪩ .what <pertanyaan>
 ⪩ .how <pertanyaan>
 ⪩ .stupidcheck <nama>
 ⪩ .handsomecheck <nama>
 ⪩ .uncleancheck <nama>
 ⪩ .hotcheck <nama>
 ⪩ .smartcheck <nama>
 ⪩ .greatcheck <nama>
 ⪩ .evilcheck <nama>
 ⪩ .dogcheck <nama>
 ⪩ .coolcheck <nama>
 ⪩ .waifucheck <nama>
 ⪩ .awesomecheck <nama>
 ⪩ .cutecheck <nama>
 ⪩ .prettycheck <nama>
 ⪩ .lovelycheck <nama>
 ⪩ .uglycheck <nama>
 ⪩ .cry
 ⪩ .hug
 ⪩ .pat
 ⪩ .wink
 ⪩ .poke
 ⪩ .smile
 ⪩ .wave
 ⪩ .blush
 ⪩ .smug
 ⪩ .happy
 ⪩ .dance
 ⪩ .cringe
 ⪩ .highfive
 ⪩ .shinobu
 ⪩ .foxgirl
 ⪩ .avatar
 ⪩ .awoo
 ⪩ .nom

ⓘ Game arcade menggunakan saldo virtual; bukan uang nyata.\`,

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
}, { quoted: qtoko })
  await conn.sendMessage(m.chat, {
    audio: readProjectAsset('media/menu.mp3'),
    mimetype: 'audio/mp4',
    ptt: true
  }, { quoted: qtoko })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:funmenu",
  commands: ["funmenu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
