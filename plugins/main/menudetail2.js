import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "menudetail2":
{

    let teks = \`
👋 Hai *\${greeting()}* \${pushname}!
Bot WhatsApp ini dibuat oleh *XnalzNotDev* untuk membantu tools, manajemen grup, dan berbagai fitur lainnya.\`;

    let image = await generateWAMessageContent({
        image: {
            url: "https://files.catbox.moe/rukmcl.png"
        },
    }, { upload: conn.waUploadToServer });

    const msg = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: proto.Message.InteractiveMessage.create({

                    header: {
                        hasMediaAttachment: true,
                        imageMessage: image.imageMessage
                    },

                    body: {
                        text: teks
                    },

                    footer: {
                        text: \`
╔─═⪩ 『 \\\`Xeryuu-Md\\\` 』
> 彡 Name Bot » Xeryuu-Md V18 × Sendrich 🍁
> 彡 Developer » XnalzNotDev 🍃
> 彡 Version » 18.0 ✨
> 彡 Language » JavaScript 🌎
> 彡 RunTime » \${runtime(process.uptime())} 💫
> 彡 *Feature* » Multy&Bug 🌟
> 彡 *StatusScriptz*  » buyVip/buyer 🎋
╚─═─═─═─═─═─═⪩

\\\`🤖 乂 𝐚 𝐢 & 𝐜 𝐡 𝐚 𝐭 乂\\\`
 ⪩ .autorespesan *<on/off>* 🅛
 ⪩ .xnalzAirespon *<on/off>* 🅛
 ⪩ .waguri *<on/off/status>* 🅛
 ⪩ .ttsanime *<text>* 🅛
 ⪩ .tts *<text>* 🅛
 ⪩ .chatgpt *<pertanyaan>* 🅛
 ⪩ .xnalz *<pertanyaan>*
 ⪩ .google *<google search>* 🅛
 ⪩ .anime *<judul anime>* 🅛
 ⪩ .loker *<pekerjaan> <kota>* 🅛
 ⪩ .ytsearch *<judul video>* 🅛
 ⪩ .happymod *<nama aplikasi>* 🅛
 ⪩ .weather *<kota>* 🅛

\\\`🎵 乂 𝐭 𝐢 𝐤 𝐭 𝐨 𝐤 乂\\\`
 ⪩ .tiktokslide *<tiktok photo>* 🅛
 ⪩ .tiktok *<link tiktok>* 🅛
 ⪩ .tiktokmp3 *<link tiktok>* 🅛
 ⪩ .tiktokptv 🅛

\\\`📱 乂 𝐬 𝐨 𝐜 𝐢 𝐚 𝐥 - 𝐦 𝐞 𝐝 𝐢 𝐚 乂\\\`
 ⪩ .facebook *<link fb>* 🅛
 ⪩ .Instagram *<link ig>*
 ⪩ .twitter *<link twitter>* 🅛
 ⪩ .threads *<link/url>* 🅛
 ⪩ .reddit *<link/url>* 🅛
 ⪩ .snapchat *<link/url>* 🅛
 ⪩ .ifunny *<link/url>*
 ⪩ .likee *<link/url>* 🅛
 ⪩ .telegram *<link/url>* 🅛
 ⪩ .tumblr *<link/url>* 🅛
 ⪩ .bluesky *<link/url>* 🅛

\\\`🎬 乂 𝐯 𝐢 𝐝 𝐞 𝐨 - 𝐩 𝐥 𝐚 𝐭 𝐟 𝐨 𝐫 𝐦 乂\\\`
 ⪩ .capcut *<link capcut>* 🅛
 ⪩ .espn *<link/url>* 🅛
 ⪩ .dailymotion *<link/url>* 🅛
 ⪩ .vimeo *<link/url>* 🅛
 ⪩ .blibli *<link/url>* 🅛
 ⪩ .sina *<link/url>* 🅛

\\\`🎵 乂 𝐦 𝐮 𝐬 𝐢 𝐜 乂\\\`
 ⪩ .spotify *<link/url>* 🅛
 ⪩ .rspotify *<link/url/query>* 🅛
 ⪩ .applesearch *<judul/title>* 🅛
 ⪩ .carimusik *<judul/Title>* 🅛
 ⪩ .ytmp3 *<url/judul>* 🅛
 ⪩ .ytmp4 *<judul/title>* 🅛
 ⪩ .play *<judul/title>* 🅛
 ⪩ .music *<judul lagu>*
 ⪩ .spsearch *<judul/artis>* 🅛
 ⪩ .spdl *<link Spotify>* 🅛
 ⪩ .play2 *<judul lagu> 🅛
 ⪩ .richyt *<judul/title>*
 ⪩ .soundcloud *<link/url>* 🅛
 ⪩ .mixcloud *<link/url>* 🅛

\\\`📌 乂 𝐥 𝐚 𝐢 𝐧 𝐧 𝐲 𝐚 乂\\\`
 ⪩ .pin *<query> [jumlah]*
 ⪩ .mediafire *>link MediaFire>* 🅛
 ⪩ *[.downloadmenu untuk lainnya]*

\\\`🖼️ 乂 𝐬 𝐭 𝐢 𝐜 𝐤 𝐞 𝐫 & 𝐜 𝐨 𝐧 𝐯 𝐞 𝐫 𝐭 乂\\\`
 ⪩ .toimg *<convert stiker>* 🅛
 ⪩ .tgsticker *<telegram sticker>* 🅛
 ⪩ .sticker *<reply media>* 🅛
 ⪩ .toimg *<replysticker>* 🅛
 ⪩ .colong *<curi stk>*
 ⪩ .getwm *<ganti wm stk>*
 ⪩ .take *<get wm stk>* 🅛
 ⪩ .smeme *<reply gambar>* 🅛

\\\`✍️ 乂 𝐭 𝐞 𝐱 𝐭 - 𝐬 𝐭 𝐲 𝐥 𝐞 乂\\\`
 ⪩ .iqccustom *<iphone quote>* 🅛
 ⪩ .iqc *<iphone quote>* 🅛
 ⪩ .bratjalan *<text jalan>* 🅛
 ⪩ .brat *<text>* 🅛
 ⪩ .bratvid *<text>* 🅛

\\\`💬 乂 𝐪 𝐮 𝐨 𝐭 𝐞 & 𝐬 𝐞 𝐚 𝐫 𝐜 𝐡 乂\\\`
 ⪩ .createquote *<quote custom>*
 ⪩ .qc *<quick chat>* 🅛
 ⪩ .searchsticker 🅛

\\\`📱 乂 𝐦 𝐞 𝐬 𝐬 𝐚 𝐠 𝐞 & 𝐠 𝐫 𝐨 𝐮 𝐩 乂\\\`
 ⪩ .swgrup2 *<via id>* 🅛
 ⪩ .delswgc 🅛
 ⪩ .swgc *<upswgc>*
 ⪩ .swdl2 *<ambilsw>* 🅛
 ⪩ .send *<reply msg>* 🅛
 ⪩ .ambil *<send ulng msg>* 🅛
 ⪩ .copyme *<your number>* 🅛
 ⪩ .copy *<reply user>* 🅛
 ⪩ .spamtag *<tag user* 🅛
 ⪩ .tag *<spam tag user>*
 ⪩ .totag *<pesan>* 🅛

\\\`🎞️ 乂 𝐦 𝐞 𝐝 𝐢 𝐚 乂\\\`
 ⪩ .tomedia 🅛
 ⪩ .anon *<anonymous chat>* 🅛
 ⪩ .polling *<custom polling>* 🅛
 ⪩ .to1xlihat *<reply ft/vd>* 🅛
 ⪩ .rvo 🅛
 ⪩ .rvo2 🅛
 ⪩ .reactspam *<replymsg>* 🅛
 ⪩ .tofigure 🅛
 ⪩ .fakestory *<reply foto> nama|caption*
 ⪩ .tomaid *<reply foto>* 🅛
 ⪩ .hijabkan *<reply foto>* 🅛
 ⪩ .botak *<reply foto>* 🅛
 ⪩ .edit *<reply foto> <prompt>* 🅛
 ⪩ .paustad *<teks>* 🅛
 ⪩ .react *<emoji> (balas pesan)* 🅛
 ⪩ .reactch *<URL channel/post> <emoji>* 🅛
 ⪩ .tovn *<to pesan suara>* 🅛
 ⪩ .tomp3 *<reply video>* 🅛
 ⪩ .tomp4 *<reply sticker WebP>*
 ⪩ .toptv *<to video pendek>* 🅛
 ⪩ .hd *<fotohd>* 🅛
 ⪩ .hd2 🅛
 ⪩ .brat <teks> 🅛
 ⪩ .bratimg <teks | warna teks | warna latar> 🅛
 ⪩ .bratvideo <teks> 🅛
 ⪩ .xeryuubrat <teks> 🅛
 ⪩ .bratbahlil <teks> 🅛

\\\`🔗 乂 𝐥 𝐢 𝐧 𝐤 & 𝐮 𝐭 𝐢 𝐥 𝐢 𝐭 𝐲 乂\\\`
 ⪩ .translate *<penerjemah>* 🅛
 ⪩ .conves 🅛
 ⪩ .getlinkgc *<didalam group>*
 ⪩ .upch *<id saluran/recomend>* 🅛
 ⪩ .upch2 *<disettings dulu>* 🅛
 ⪩ .tourl *<Catbox + penyedia cadangan>* 🅛
 ⪩ .tourl2 *<Pixhost> + Rich Preview* 🅛
 ⪩ .cekidch *<linkch>* 🅛
 ⪩ .readmore *<teks>* 🅛
 ⪩ .idtolink *<konversi>*
 ⪩ .ssweb *<URL website>* 🅛
 ⪩ .toqr *<teks/URL>* 🅛
 ⪩ .qr *<teks/URL>* 🅛
 ⪩ .cekqr *<kirim/reply foto QR>* 🅛
 ⪩ .tinyurl *<URL>* 🅛
 ⪩ .fliptext *<teks>* 🅛
 ⪩ .styletext *<teks>* 🅛
 ⪩ .dbinary *<biner>* 🅛
 ⪩ .ebinary *<teks>* 🅛
 ⪩ .getbio *<balas/tag>*
 ⪩ .ceknik *<16 digit; format saja>* 🅛
 ⪩ .gitclone *<URL repository>*

\\\`💰 乂 𝐫 𝐩 𝐠 & 𝐞 𝐜 𝐨 𝐧 𝐨 𝐦 𝐲 乂\\\`
 ⪩ .kerja
 ⪩ .beli
 ⪩ .bank
 ⪩ .shop
 ⪩ .berburu
 ⪩ .crafting
 ⪩ .heal
 ⪩ .inventory
 ⪩ .dailymisi
 ⪩ .weekly
 ⪩ .monthly
 ⪩ .yearly
 ⪩ .ngojek
 ⪩ .polisi 🅛
 ⪩ .roket 🅛
 ⪩ .selectskill
 ⪩ .cekskill
 ⪩ .makan
 ⪩ .tidur 🅛
 ⪩ .mengaji 🅛
 ⪩  .joinrpg
 ⪩  .exitrpg
 ⪩  .jual
 ⪩ .redeem
 ⪩ .memancing
 ⪩ .merampok
 ⪩ .mining
 ⪩ .nebang
 ⪩ .repair 🅛
 ⪩ .atmall
 ⪩ .dompet 🅛
 ⪩ .werewolf
 ⪩ .fightnaga
 ⪩ .fightkucing
 ⪩ .fightphonix
 ⪩ .fightgriffin
 ⪩ .fightkyubi
 ⪩ .fightcentaur
 ⪩ .fight
 ⪩ .duel
 ⪩ .perangsarung
 ⪩ .nabung 🅛
 ⪩ .bankcek
 ⪩ .banknabung
 ⪩ .banktarik
 ⪩ .bonus
 ⪩ .bansos
 ⪩ .gajian
 ⪩ .maling
 ⪩ .rob
 ⪩ .rampok
 ⪩ .buah
 ⪩ .berkebon
 ⪩ .collect
 ⪩ .taxy
 ⪩ .mulung
 ⪩ .berdagang
 ⪩ .nguli
 ⪩ .petshop
 ⪩ .kolam
 ⪩ .koboy
 ⪩ .referal
 ⪩ .sampah
 ⪩ .upgrade
 ⪩ .ulartangga
 ⪩ .leaderboard
 ⪩ .pinjol
 ⪩ .belivga
 ⪩ .nambangkripto
 ⪩ .jualkripto
 ⪩ .pilihclass 🅛
 ⪩ .mystats
 ⪩ .battle 🅛
 ⪩ .invest
 ⪩ .portofolio
 ⪩ .blackinvest
 ⪩ .balapan
 ⪩ .nyawit 🅛

\\\`🌤️ 乂 𝐠 𝐚 𝐦 𝐞 - 𝐦 𝐞 𝐧 𝐮 乂\\\`
 ⪩ .tebakanml
 ⪩ .tebakgame
 ⪩ .tebaklogo
 ⪩ .tebaksurah
 ⪩ .blackjack
 ⪩ .bet <jumlah> <1-6> (saldo virtual)
 ⪩ .casino <jumlah>
 ⪩ .slot <jumlah> (saldo virtual)
 ⪩ .lotre open 🅛
 ⪩ .lotre buy <jumlah> 🅛
 ⪩ .lotre status 🅛
 ⪩ .lotre cancel 🅛
 ⪩ .poker3 start <jumlah>
 ⪩ .hilo start <jumlah>
 ⪩ .high
 ⪩ .low
 ⪩ .take 🅛
 ⪩ .cancel
 ⪩ .rr join <jumlah> spin claim cancel
 ⪩ .sabung <jumlah> (adu skor virtual)
 ⪩ .bomb start pilih <1-5> 🅛
 ⪩ .heist
 ⪩ .begal
 ⪩ .tebakkata 🅛
 ⪩ .tebaktebakan
 ⪩ .tebaklirik
 ⪩ .tebakgambar 🅛
 ⪩ .tebaklagu 🅛
 ⪩ .tebakanime 🅛
 ⪩ .tebakanimasi 🅛
 ⪩ .tebakkimia 🅛
 ⪩ .asahotak 🅛
 ⪩ .siapaaku 🅛
 ⪩ .susunkata 🅛
 ⪩ .tekateki
 ⪩ .tebakbendera 🅛
 ⪩ .tebakbenderav2 🅛
 ⪩ .tebakkabupaten
 ⪩ .caklontong 🅛
 ⪩ .family100 🅛
 ⪩ .werewolf
 ⪩ .nyerah

\\\`🎭 乂 𝐟 𝐮 𝐧 & 𝐬 𝐞 𝐚 𝐫 𝐜 𝐡 乂\\\`
 ⪩ .roasting *number*
 ⪩ .cogan *<search>*
 ⪩ .cecan *<search>*
 ⪩ .lazada *<mencari barang>*
 ⪩ .waifu *search*
 ⪩ .yt *<search>*
 ⪩ .cekkhodam *<nama>*
 ⪩ .cekgila *<funmenu>*
 ⪩ .cekwaras *<funmenu>*
 ⪩ .jodoh *<funmenu>*
 ⪩ .math *<ekspresi matematika>* 🅛
 ⪩ .fact
 ⪩ .pick *<opsi1 | opsi2>*
 ⪩ .soulmate *<nama1 | nama2>*
 ⪩ .fitnah
 ⪩ .can
 ⪩ .is
 ⪩ .when
 ⪩ .where
 ⪩ .what
 ⪩ .how
 ⪩ .stupidcheck
 ⪩ .handsomecheck
 ⪩ .uncleancheck
 ⪩ .hotcheck
 ⪩ .smartcheck
 ⪩ .greatcheck
 ⪩ .evilcheck
 ⪩ .dogcheck
 ⪩ .coolcheck
 ⪩ .waifucheck
 ⪩ .awesomecheck
 ⪩ .cutecheck
 ⪩ .prettycheck
 ⪩ .lovelycheck
 ⪩ .uglycheck
 ⪩ .hornycheck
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
 ⪩ .kiss
 ⪩ .bite
 ⪩ .yeet
 ⪩ .bully
 ⪩ .bonk
 ⪩ .slap
 ⪩ .glomp
 ⪩ .cuddle
 ⪩ .handhold
 ⪩ .tickle
 ⪩ .kill
 ⪩ .lick
 ⪩ .spank
 ⪩ .funfeed
 ⪩ .foxgirl
 ⪩ .avatar
 ⪩ .lyrics 🅛
 ⪩ .suit
 ⪩ .tictactoe
 ⪩ .truth
 ⪩ .couple

\\\`🎨 乂 𝐢 𝐦 𝐚 𝐠 𝐞 & 𝐛 𝐨 𝐭 乂\\\`
 ⪩ .quoteimg *<image+quote>*
 ⪩ .balogo *<bikin logo>*
 ⪩ .animefind *<reply foto>* 🅛
 ⪩ .totalfitur
 ⪩ .addsewa *<Sewa bot grup>*
 ⪩ .listsewa *<List Sewa aktif>*
 ⪩ .listgrup *<list grup bot>*
 ⪩ .ban *<tag/reply user>*
 ⪩ .unban *<tag/reply user>*
 ⪩ .deobf *<membuka encrypt>*
 ⪩ .payment *<dana/ovo>*
 ⪩ .qris *<payment>*
 ⪩ .donasi *<support developer>* 🅛

\\\`🛡️ 乂 𝐚 𝐧 𝐭 𝐢 & 𝐬 𝐞 𝐜 𝐮 𝐫 𝐢 𝐭 𝐲 乂\\\`
 ⪩ .antilinkall *<on/off>*
 ⪩ .antilinkch *<on/off>*
 ⪩ .antilinkig *<on/off>*
 ⪩ .antilinktele *<on/off>*
 ⪩ .antiwame *<on/off>*
 ⪩ .antitagsw *<on/off>*
 ⪩ .antispam *<on/off>*
 ⪩ .antikudeta *<on/off>*
 ⪩ .antipromosi *<on/off>*
 ⪩ .antivirtex *<on/off>*
 ⪩ .antinsfw *<on/off/status>*
 ⪩ .autostickergc *<on/off/status>* 🅛
 ⪩ .antibot *<on/off>*
 ⪩ .ban *<tag/reply user>*

\\\`👥 乂 𝐦 𝐞 𝐦 𝐛 𝐞 𝐫 & 𝐚 𝐝 𝐦 𝐢 𝐧 乂\\\`
 ⪩ .setppgc *<change pp grup>*
 ⪩ .cekjawa *<nama>*
 ⪩ .cekcantik *<nama>*
 ⪩ .cekganteng *<nama>*
 ⪩ .leave *<keluar gb>*
 ⪩ .cekid *<listgb/id>* 🅛
 ⪩ .idgrup *<cek id gb>*
 ⪩ .infogc *<group info>*
 ⪩ .beban *<cek beban group>*
 ⪩ .member *<jumlah member>*
 ⪩ .totalchat
 ⪩ .oldestmember *<member lama>*
 ⪩ .joinhistory
 ⪩ .lefthistory
 ⪩ .getlinkgc *<ambil link gc>*
 ⪩ .promote *<naikkan admin>*
 ⪩ .demote *<turunkan admin>*
 ⪩ .add *<tambah member>*
 ⪩ .delete *<hapus pesan>*
 ⪩ .pinpesan *<reply pesan>*
 ⪩ .unpin *<reply pesan>*

\\\`🔒 乂 𝐠 𝐫 𝐨 𝐮 𝐩 - 𝐜 𝐨 𝐧 𝐭 𝐫 𝐨 𝐥 乂\\\`
 ⪩ .open *<buka group>*
 ⪩ .close *<tutup group>*
 ⪩ .closetime *<waktu tutup>*
 ⪩ .opentime *<waktu buka>*
 ⪩ .goodmorning *<on/off [jam]>*
 ⪩ .goodnight *<on/off [jam]>*
 ⪩ .autoadzan *<on/off>* 🅛
 ⪩ .welcome *<on/off sambutan>*
 ⪩ .setwelcome
 ⪩ .goodbye *<on/off perpisahan>*
 ⪩ .setgoodbye
 ⪩ .setleft *<template keluar>*
 ⪩ .changeleft *<template baru>* 🅛
 ⪩ .delsetleft
 ⪩ .mute *<on/off>*
 ⪩ .warn *<beri peringatan>*
 ⪩ .resetwarn *<reset peringatan>*
 ⪩ .inactive *<cek member pasif>*
 ⪩ .afk *<afk + alasan>*
 ⪩ .unlockgc
 ⪩ .lockgc
 ⪩ .unblacklist *<tag @user>*
 ⪩ .blacklist *<tag @user>*

\\\`📢 乂 𝐭 𝐚 𝐠 & 𝐥 𝐢 𝐬 𝐭 乂\\\`
 ⪩ .hidetag *<sebut anggota>*
 ⪩ .tagall
 ⪩ .totag *<pesan + mention>* 🅛
 ⪩ .send *<kirim pesan>* 🅛
 ⪩ .ambil *<kirim ulang pesan>* 🅛
 ⪩ .list *<lihat list>*
 ⪩ .addlist *<tambah list>*
 ⪩ .dellist *<hapus list>*

\\\`⚔️ 乂 𝐚 𝐜 𝐭 𝐢 𝐨 𝐧 & 𝐟 𝐮 𝐧 乂\\\`
 ⪩ .kudeta *<kick semua member>*
 ⪩ .couple *<funmenu group>*
 ⪩ .roastmem *<roasting member>*
 ⪩ .warcall *<judul panggilan>*
 ⪩ .setprefix *<prefix>*

\\\`🛒 乂 𝐬 𝐭 𝐨 𝐫 𝐞 乂\\\`
 ⪩ .listproduk *<setting.js>*
 ⪩ .proses *<store>*
 ⪩ .done *<store>*

\\\`📢 乂 𝐜 𝐡 𝐚 𝐧 𝐧 𝐞 𝐥 - 𝐣 𝐩 𝐦 乂\\\`
 ⪩ .cekidch *<link saluran>* 🅛
 ⪩ .addidch *<link saluran jpm>*
 ⪩ .delidch
 ⪩ .jpmch 🅛
 ⪩ .jpm *<jpm biasa>* 🅛
 ⪩ .jpm2 *<jpm video>* 🅛
 ⪩ .jpm3 *<jpm foto>* 🅛

\\\`📣 乂 𝐛 𝐫 𝐨 𝐚 𝐝 𝐜 𝐚 𝐬 𝐭 - 𝐠 𝐫 𝐮 𝐩 乂\\\`
 ⪩ .broadcast *<jumlah> <pesan>* 🅛
 ⪩ .broadcast *<pesan>* 🅛
 ⪩ .stopbroadcast
 ⪩ .broadcaststatus *<status broadcast>*
 ⪩ .blacklistbroadcast
 ⪩ .blacklistadzan 🅛

\\\`👥 乂 𝐤 𝐨 𝐧 𝐭 𝐚 𝐤 乂\\\`
 ⪩ .savekontak *<savekontak group>* 🅛
 ⪩ .pushkontak

\\\`🎮 乂 𝐭 𝐨 𝐩 - 𝐮 𝐩 - 𝐠 𝐚 𝐦 𝐞 乂\\\`
 ⪩ .topup *<menu top up>*
 ⪩ .ff *<ID> <nominal>*
 ⪩ .ml *<ID> <server> <nominal>*
 ⪩ .roblox *<username> <nominal>*
 ⪩ .cekharga *<ff/ml/roblox>* 🅛
 ⪩ .harga *<ff/ml/roblox>*
 ⪩ .topupstatus *<ref transaksi>*
 ⪩ .cekstatus *<ref transaksi>* 🅛

\\\`💳 乂 𝐝 𝐞 𝐩 𝐨 𝐬 𝐢 𝐭 - 𝐪 𝐫 𝐢 𝐬 乂\\\`
 ⪩ .deposit *<jumlah>*
 ⪩ .depo *<jumlah>* 🅛
 ⪩ .depositstatus *<ref deposit>*
 ⪩ .cekdeposit *<ref deposit>*
 ⪩ .depositcancel *<ref deposit>*

\\\`📱 乂 𝐧 𝐨 𝐤 𝐨 𝐬 - 𝐨 𝐭 𝐩 乂\\\`
 ⪩ .nokos *<menu nokos>*
 ⪩ .nokosorder *<service> <country>*
 ⪩ .nokosprice *<service> <country>*
 ⪩ .nokosservices *[country]*
 ⪩ .nokosstatus *<ref order>*
 ⪩ .nokoscancel *<ref order>*

\\\`🛒 乂 𝐩 𝐚 𝐧 𝐞 𝐥 / 𝐬 𝐞 𝐰 𝐚 - 𝐛 𝐨 𝐭 乂\\\`
 ⪩ .listproduk *<daftar produk>*
 ⪩ .belistore *<kode produk>*
 ⪩ .orderstatus *<ref order>*
 ⪩ .ordercancel *<ref order>*
 ⪩ .ceksewa *<status sewa>*

\\\`🌐 乂 𝐰 𝐞 𝐛 𝐬 𝐢 𝐭 𝐞 - 𝐩 𝐫 𝐨 𝐣 𝐞 𝐜 𝐭 乂\\\`
 ⪩ .gethtml *<link/domain>* 🅛
 ⪩ .enchtml *<lock html>* 🅛
 ⪩ .deployweb *<reply html/zip>*
 ⪩ .listweb *<list project web>* 🅛
 ⪩ .delweb 🅛
 ⪩ .historyweb *<show project web>* 🅛
 ⪩ .infoweb *<info project>* 🅛
 ⪩ .cekweb *<cek project>* 🅛

\\\`🛠️ 乂 𝐟 𝐢 𝐥 𝐞 & 𝐜 𝐨 𝐝 𝐞 乂\\\`
 ⪩ .gethtml *<link/domain>* 🅛
 ⪩ .addcase2 *<reply case>* 🅛
 ⪩ .addcase *<add fitur>* 🅛
 ⪩ .delcase *<delete fitur>* 🅛
 ⪩ .getcode *<message>* 🅛
 ⪩ .tobase64 *<text>* 🅛

\\\`🎵 乂 𝐚 𝐮 𝐝 𝐢 𝐨 & 𝐦 𝐞 𝐝 𝐢 𝐚 乂\\\`
 ⪩ .toaudio *<mp4 to mp3>*
 ⪩ .mp4toaudio *<mp4 to mp3>* 🅛
 ⪩ .audiotourl *<mp3 url>* 🅛
 ⪩ .toptv 🅛

\\\`🔎 乂 𝐬 𝐞 𝐚 𝐫 𝐜 𝐡 & 𝐢 𝐧 𝐟 𝐨 乂\\\`
 ⪩ .cekcuaca *<kota>*
 ⪩ .swdl *<ambilsw>* 🅛
 ⪩ .getpp *<ambil profil user>*
 ⪩ .number-info *<nomor>* 🅛
 ⪩ .search-username *<usn>* 🅛
 ⪩ .cekdevice 🅛
 ⪩ .school-track
 ⪩ .nik-information *<nik>* 🅛

\\\`🖥️ 乂 𝐩 𝐚 𝐧 𝐞 𝐥 乂\\\`
 ⪩ .Cpanel
 ⪩ .Cadmin
 ⪩ .Lispanel
 ⪩ .Listadmin
 ⪩ .Delpanel
 ⪩ .Deladmin
 ⪩ .1gb-v2 - unli-2 🅛
 ⪩ .Listpanel-v2
 ⪩ .Listadmin-v2
 ⪩ .Delpanel-v2
 ⪩ .Deladmin-v2

\\\`💻 乂 𝐜 𝐚 𝐬 𝐞 & 𝐝 𝐞 𝐯 𝐞 𝐥 𝐨 𝐩 𝐞 𝐫 乂\\\`
 ⪩ .gethtml *<link/domain>* 🅛
 ⪩ .Getcase *<ambil case>* 🅛
 ⪩ .Addcase2 *<reply case>* 🅛
 ⪩ .Addcase *<tambah case>* 🅛
 ⪩ .Delcase *<delete case>* 🅛
 ⪩ .Panduan *<information>*
 ⪩ .totalgc *<totalgc bot>*

\\\`⚙️ 乂 𝐛 𝐨 𝐭 - 𝐦 𝐨 𝐝 𝐞 乂\\\`
 ⪩ .Public *<publik mode>*
 ⪩ .Self *<pribadi mode>*
 ⪩ .anticall *<on/off>*
 ⪩ .autoread *<on/off>* 🅛
 ⪩ .autotyping *<on/off>* 🅛
 ⪩ .readsw *<on/off>* 🅛
 ⪩ .autobio *<on/off>* 🅛
 ⪩ .autopromosi *<on/off>* 🅛
 ⪩ .owneroffmode *<on/off>*
 ⪩ .maintenance *<on/off/status>*

\\\`👑 乂 𝐨 𝐰 𝐧 𝐞 𝐫 & 𝐬 𝐞 𝐥 𝐥 𝐞 𝐫 乂\\\`
 ⪩ .Addowner
 ⪩ .DelOwner
 ⪩ .Listowner
 ⪩ .Addseller
 ⪩ .Delseller
 ⪩ .Listseller

\\\`🔧 乂 𝐬 𝐲 𝐬 𝐭 𝐞 𝐦 乂\\\`
 ⪩ .Restart
 ⪩ .Ping
 ⪩ .Clearchat 🅛
 ⪩ .saham <kode BEI> 🅛
 ⪩ .cekplat <nomor> 🅛
 ⪩ .cekerror (owner) 🅛
 ⪩ .terminal (owner)

\\\`🧠 乂 𝐭 𝐞 𝐛 𝐚 𝐤 & 𝐪 𝐮 𝐢 𝐬 乂\\\`
 ⪩ .tebakkata 🅛
 ⪩ .asahotak 🅛
 ⪩ .susunkata 🅛
 ⪩ .tebakgambar 🅛
 ⪩ .tebaklagu 🅛
 ⪩ .tebakanime 🅛
 ⪩ .tebakanimasi 🅛
 ⪩ .tebakbendera 🅛
 ⪩ .tebakkimia 🅛
 ⪩ .family100 🅛
 ⪩ .caklontong 🅛
 ⪩ .tebakemoji
 ⪩ .siapaaku 🅛
 ⪩ .cepattepat

\\\`⚔️ 乂 𝐩 𝐯 𝐩 乂\\\`
 ⪩ .ttt *<PvP @user>*
 ⪩ .suit *<PvP @user>*
 ⪩ .connect4 *<PvP @user>*

\\\`🎲 乂 𝐦 𝐢 𝐧 𝐢 - 𝐠 𝐚 𝐦 𝐞 乂\\\`
 ⪩ .tebakangka *<angka 1-100>* 🅛
 ⪩ .dadu *<sisi> <jumlah>*
 ⪩ .highlow *<high/low>*
 ⪩ .memory *<2 kartu>*
 ⪩ .speedtype *<jawaban>*
 ⪩ .mathbattle *<jawaban>* 🅛

\\\`🎰 乂 𝐣 𝐮 𝐝 𝐢 乂\\\`
 ⪩ .judi <jumlah 🅛
 ⪩ .judipvp @user <jumlah> 🅛
 ⪩ .terimajudi
 ⪩ .tolakjudi 🅛
 ⪩ .judistats 🅛

\\\`🏆 乂 𝐬 𝐭 𝐚 𝐭 𝐢 𝐬 𝐭 𝐢 𝐤 乂\\\`
 ⪩ .gamestats *<statistikmu>*
 ⪩ .rank *<ranking>*
 ⪩ .gamerank *<ranking>*
 ⪩ .gamehelp *<panduan>*

\\\`💰 乂 𝐞 𝐜 𝐨 𝐧 𝐨 𝐦 𝐲 乂\\\`
 ⪩ .me *<kartu profil> * 🅛
 ⪩ .profile 🅛
 ⪩ .saldo
 ⪩ .bank
 ⪩ .deposit <jumlah>
 ⪩ .withdraw <jumlah>
 ⪩ .transfer @user <jumlah>
 ⪩ .daily
 ⪩ .weekly
 ⪩ .monthly
 ⪩ .work
 ⪩ .crime
 ⪩ .rob @user
 ⪩ .memancing
 ⪩ .mining
 ⪩ .nebang
 ⪩ .nyampah 🅛
 ⪩ .berburu
 ⪩ .rest

\\\`🛒 乂 𝐬 𝐡 𝐨 𝐩 & 𝐢 𝐧 𝐯 𝐞 𝐧 𝐭 𝐨 𝐫 𝐲 乂\\\`
 ⪩ .shop
 ⪩ .buy <item> <jumlah>
 ⪩ .sell <item> <jumlah>
 ⪩ .inventory
 ⪩ .use <item>

\\\`🌾 乂 𝐟 𝐚 𝐫 𝐦 & 𝐛 𝐮 𝐬 𝐢 𝐧 𝐞 𝐬 𝐬 乂\\\`
 ⪩ .farm
 ⪩ .tanam <jumlah>
 ⪩ .panen
 ⪩ .bisnis
 ⪩ .belibisnis <type>
 ⪩ .claimbisnis

\\\`🎯 乂 𝐦 𝐢 𝐬 𝐬 𝐢 𝐨 𝐧 & 𝐚 𝐜 𝐡 𝐢 𝐞 𝐯 𝐞 𝐦 𝐞 𝐧 𝐭 乂\\\`
 ⪩ .misi 🅛
 ⪩ .claimmisi
 ⪩ .achievement
 ⪩ .leaderboard

\\\`💳 乂 𝐡 𝐮 𝐭 𝐚 𝐧 𝐠 乂\\\`
 ⪩ .pinjam <jumlah>
 ⪩ .bayarhutang <jumlah>

\\\`⚔️ 乂 𝐚 𝐝 𝐯 𝐞 𝐧 𝐭 𝐮 𝐫 𝐞 & 𝐜 𝐨 𝐦 𝐛 𝐚 𝐭 乂\\\`
 ⪩ .adventure
 ⪩ .berburu
 ⪩ .merampok
 ⪩ .werewolf
 ⪩ .repair 🅛

\\\`💰 乂 𝐞 𝐜 𝐨 𝐧 𝐨 𝐦 𝐲 乂\\\`
 ⪩ .beli
 ⪩ .bank
 ⪩ .shop
 ⪩ .jual
 ⪩ .kerja
 ⪩ .redeem
 ⪩ .transfer
 ⪩ .dompet 🅛

\\\`🎒 乂 𝐜 𝐡 𝐚 𝐫 𝐚 𝐜 𝐭 𝐞 𝐫 乂\\\`
 ⪩ .crafting
 ⪩ .heal
 ⪩ .inventory
 ⪩ .selectskill
 ⪩ .cekskill
 ⪩ .makan
 ⪩ .tidur 🅛
 ⪩ .mengaji 🅛

\\\`🌱 乂 𝐚 𝐜 𝐭 𝐢 𝐯 𝐢 𝐭 𝐲 乂\\\`
 ⪩ .nyampah 🅛
 ⪩ .memancing
 ⪩ .mining
 ⪩ .nebang
 ⪩ .dailymisi
 ⪩ .weekly
 ⪩ .monthly
 ⪩ .yearly
 ⪩ .ngojek

\\\`🚀 乂 𝐬 𝐩 𝐞 𝐜 𝐢 𝐚 𝐥 乂\\\`
 ⪩ .polisi 🅛
 ⪩ .roket 🅛
 ⪩ .wikwik (duel stamina 8 ronde) 🅛
 ⪩ .ewe-paksa (misi penyelamatan) 🅛
 ⪩ .open-bo (buka booth usaha) 🅛
 ⪩ .joinrpg
 ⪩ .exitrpg
 ⪩ .atmall

\\\`乂 𝐫 𝐩 𝐠 - 𝐦 𝐞 𝐧 𝐮 乂\\\`

 ⪩ .kerja
 ⪩ .fightnaga
 ⪩ .fightkucing
 ⪩ .fightphonix
 ⪩ .fightgriffin
 ⪩ .fightkyubi
 ⪩ .fightcentaur
 ⪩ .nabung 🅛
 ⪩ .mining
 ⪩ .bankcek
 ⪩ .maling
 ⪩ .banknabung
 ⪩ .banktarik
 ⪩ .berkebon
 ⪩ .crafting
 ⪩ .bet
 ⪩ .bonus
 ⪩ .buah
 ⪩ .nebang
 ⪩ .bekerja
 ⪩ .bansos
 ⪩ .taxy
 ⪩ .mulung
 ⪩ .berburu
 ⪩ .polisi 🅛
 ⪩ .berdagang
 ⪩ .rampok
 ⪩ .bunuh
 ⪩ .collect
 ⪩ .mancing
 ⪩ .repair 🅛
 ⪩ .feed 🅛
 ⪩ .fight
 ⪩ .gajian
 ⪩ .upgrade
 ⪩ .transfer
 ⪩ .shop
 ⪩ .selectskill
 ⪩ .sampah
 ⪩ .roket 🅛
 ⪩ .ojek
 ⪩ .nguli
 ⪩ .pasar
 ⪩ .rob
 ⪩ .referal
 ⪩ .petshop
 ⪩ .kolam
 ⪩ .koboy
 ⪩ .leaderboard
 ⪩ .casino
 ⪩ .ewe-paksa (misi penyelamatan) 🅛
 ⪩ .duel
 ⪩ .petualang
 ⪩ .perangsarung
 ⪩ .ulartangga
 ⪩ .slot
 ⪩ .blackjack
 ⪩ .lotre 🅛
 ⪩ .poker3
 ⪩ .hilo
 ⪩ .rr
 ⪩ .sabung
 ⪩ .bomb 🅛
 ⪩ .heist
 ⪩ .begal

\\\`🔮 乂 𝐫 𝐚 𝐦 𝐚 𝐥 𝐚 𝐧 乂\\\`
 ⪩ .artinama
 ⪩ .artimimpi
 ⪩ .ramaljodoh
 ⪩ .ramaljodohbali
 ⪩ .ramalcinta
 ⪩ .cocoknama
 ⪩ .pasangan
 ⪩ .suamiistri
 ⪩ .jadiannikah

\\\`💼 乂 𝐧 𝐚 𝐬 𝐢 𝐛 & 𝐤 𝐞 𝐡 𝐢 𝐝 𝐮 𝐩 𝐚 𝐧 乂\\\`
 ⪩ .sifatusaha 🅛
 ⪩ .rezeki 🅛
 ⪩ .pekerjaan 🅛
 ⪩ .nasib 🅛
 ⪩ .penyakit 🅛
 ⪩ .keberuntungan 🅛
 ⪩ .peruntungan

 \\\`🪬 乂 𝐭 𝐫 𝐚 𝐝 𝐢 𝐬 𝐢 乂\\\`
 ⪩ .tarot
 ⪩ .fengshui 🅛
 ⪩ .haribaik
 ⪩ .harisangar 🅛
 ⪩ .harisial 🅛
 ⪩ .nagahari 🅛
 ⪩ .arahrezeki 🅛
 ⪩ .weton 🅛
 ⪩ .karakter 🅛
 ⪩ .memancing
 ⪩ .masabubur 🅛
 ⪩ .zodiak 🅛
 ⪩ .shio 🅛

\\\`🎨 乂 𝐛 𝐚 𝐬 𝐢 𝐜 - 𝐞 𝐝 𝐢 𝐭 𝐢 𝐧 𝐠 乂\\\`
 ⪩ .putihkan 🅛
 ⪩ .hitamkan 🅛
 ⪩ .edit 🅛
 ⪩ .tomirror 🅛
 ⪩ .tovintage 🅛
 ⪩ .toanime 🅛

\\\`👤 乂 𝐟 𝐚 𝐜 𝐞 & 𝐬 𝐭 𝐲 𝐥 𝐞 乂\\\`
 ⪩ .tobersama 🅛
 ⪩ .toblonde 🅛
 ⪩ .tobotak 🅛
 ⪩ .tohijab 🅛
 ⪩ .tomekah 🅛
 ⪩ .tobabi 🅛
 ⪩ .tobrewok 🅛
 ⪩ .tochibi 🅛
 ⪩ .tokacamata 🅛

\\\`🧩 乂 𝐚 𝐫 𝐭 & 𝐜 𝐡 𝐚 𝐫 𝐚 𝐜 𝐭 𝐞 𝐫 乂\\\`
 ⪩ .tofigura 🅛
 ⪩ .tovigurav2
 ⪩ .tofigurav3 🅛
 ⪩ .todpr 🅛
 ⪩ .toghibli 🅛
 ⪩ .tojepang 🅛
 ⪩ .tolego 🅛
 ⪩ .tomaya 🅛
 ⪩ .tomoai 🅛
 ⪩ .toreal 🅛

\\\`✨ 乂 𝐞 𝐟 𝐟 𝐞 𝐜 𝐭 乂\\\`
 ⪩ .tosdmtinggi 🅛
 ⪩ .tosatan 🅛
 ⪩ .tosad 🅛
 ⪩ .tosexy 🅛
 ⪩ .tobugil 🅛

\\\`🔎 乂 𝐬 𝐨 𝐜 𝐢 𝐚 𝐥 - 𝐬 𝐭 𝐚 𝐥 𝐤 乂\\\`
 ⪩ .stalkig 🅛
 ⪩ .stalktt 🅛
 ⪩ .stalktele 🅛
 ⪩ .stalkyt 🅛
 ⪩ .stalkroblox 🅛
 ⪩ .stalkml 🅛

\\\`📰 乂 𝐧 𝐞 𝐰 𝐬 乂\\\`
 ⪩ .antara 🅛
 ⪩ .cnbc 🅛
 ⪩ .cnn 🅛
 ⪩ .kompas 🅛
 ⪩ .merdeka
 ⪩ .sindonews 🅛
 ⪩ .suara

\\\`✍️ 乂 𝐭 𝐞 𝐱 𝐭 - 𝐞 𝐟 𝐟 𝐞 𝐜 𝐭 乂\\\`
 ⪩ .glitchtext 🅛
 ⪩ .writetext 🅛
 ⪩ .advancedglow 🅛
 ⪩ .typographytext 🅛
 ⪩ .pixelglitch 🅛
 ⪩ .neonglitch 🅛
 ⪩ .flagtext 🅛
 ⪩ .flag3dtext 🅛
 ⪩ .deletingtext 🅛
 ⪩ .glowingtext 🅛
 ⪩ .underwatertext 🅛
 ⪩ .gradienttext 🅛

\\\`🎀 乂 𝐥 𝐨 𝐠 𝐨 & 𝐬 𝐭 𝐲 𝐥 𝐞 乂\\\`
 ⪩ .blackpinkstyle
 ⪩ .blackpinklogo
 ⪩ .logomaker 🅛
 ⪩ .cartoonstyle 🅛
 ⪩ .papercutstyle 🅛
 ⪩ .watercolortext 🅛
 ⪩ .effectclouds 🅛

\\\`🌌 乂 𝐰 𝐚 𝐥 𝐥 𝐩 𝐚 𝐩 𝐞 𝐫 & 𝐬 𝐩 𝐞 𝐜 𝐢 𝐚 𝐥 乂\\\`
 ⪩ .summerbeach 🅛
 ⪩ .luxurygold 🅛
 ⪩ .multicoloredneon 🅛
 ⪩ .multicoloyellowneon 🅛
 ⪩ .sandsummer 🅛
 ⪩ .galaxywallpaper 🅛
 ⪩ .1917style 🅛
 ⪩ .makingneon 🅛
 ⪩ .royaltext 🅛
 ⪩ .freecreate 🅛
 ⪩ .galaxystyle 🅛
 ⪩ .lighteffects 🅛

\\\`🕌 乂 𝐢 𝐛 𝐚 𝐝 𝐚 𝐡 乂\\\`
 ⪩ .jadwalsholat
 ⪩ .niatsholat 🅛
 ⪩ .surah 🅛
 ⪩ .berdoa 🅛
 ⪩ .ayatkursi 🅛

\\\`📖 乂 𝐚 𝐥 - 𝐪 𝐮 𝐫 𝐚 𝐧 乂\\\`
 ⪩ .alquran
 ⪩ .asmaulhusna 🅛
 ⪩ .gislam 🅛

\\\`☪️ 乂 𝐢 𝐬 𝐥 𝐚 𝐦 𝐢 𝐜 - 𝐜 𝐨 𝐧 𝐭 𝐞 𝐧 𝐭 乂\\\`
 ⪩ .kataislam 🅛
 ⪩ .pantunislam 🅛

\\\`💭 乂 𝐪 𝐮 𝐨 𝐭 𝐞 𝐬 乂\\\`
 ⪩ .faktaunik
 ⪩ .katailham
 ⪩ .katasenja
 ⪩ .motivasi
 ⪩ .pantun
 ⪩ .puisi
 ⪩ .quotes
 ⪩ .quotesanime
 ⪩ .quotesbucin
 ⪩ .quotesdilan
 ⪩ .quotesislamic

\\\`🎵 乂 𝐚 𝐮 𝐝 𝐢 𝐨 - 𝐞 𝐟 𝐟 𝐞 𝐜 𝐭 乂\\\`
 ⪩ .bass 🅛
 ⪩ .blown 🅛
 ⪩ .deep 🅛
 ⪩ .earrrape
 ⪩ .fast 🅛
 ⪩ .fat
 ⪩ .nightcore 🅛
 ⪩ .reverse 🅛
 ⪩ .robot 🅛
 ⪩ .slow 🅛
 ⪩ .smooth 🅛
 ⪩ .tupai 🅛

\\\`🎲 乂 𝐫 𝐚 𝐧 𝐝 𝐨 𝐦 乂\\\`
 ⪩ .apakah
 ⪩ .bisakah
 ⪩ .kapankah
 ⪩ .bagaimanakah
 ⪩ .kerangajaib *<pertanyaan>*
 ⪩ .coinflip
 ⪩ .8ball *<pertanyaan>*
 ⪩ .pujian *<nama/tag>*
 ⪩ .roast *<nama/tag>*
 ⪩ .pantun
 ⪩ .pilih *<opsi1 | opsi2>*
 ⪩ .wouldyourather
 ⪩ .ramalkeberuntungan
 ⪩ .ceksifat
 ⪩ .cekhoby
 ⪩ .wangy
 ⪩ .rate
 ⪩ .top

\\\`🖼️ 乂 𝐫 𝐚 𝐧 𝐝 𝐨 𝐦 - 𝐩 𝐡 𝐨 𝐭 𝐨 乂\\\`
 ⪩ .aesthetic
 ⪩ .antiwork
 ⪩ .bike
 ⪩ .blackpink
 ⪩ .boneka
 ⪩ .couplepic
 ⪩ .profilepic
 ⪩ .pubg
 ⪩ .randomboy
 ⪩ .randomgirl
 ⪩ .rose
 ⪩ .ryujin
 ⪩ .ulzzangboy
 ⪩ .ulzzanggirl
 ⪩ .wallml
 ⪩ .wallphone
 ⪩ .coffee
 ⪩ .cat
 ⪩ .kpop
 ⪩ .hacking
 ⪩ .squirrel
 ⪩ .8ballpool
 ⪩ .dogwoof
 ⪩ .catmeow
 ⪩ .goose
 ⪩ .goosebird
 ⪩ .lizardpic
 ⪩ .wallpaper *<query>*
 ⪩ .wikimedia *<query>*

\\\`💘 乂 𝐫 𝐞 𝐥 𝐚 𝐭 𝐢 𝐨 𝐧 𝐬 𝐡 𝐢 𝐩 乂\\\`
 ⪩ .cekganteng
 ⪩ .cekcantik
 ⪩ .cekgay
 ⪩ .ceklesbi
 ⪩ .cekjodoh
 ⪩ .jodoh *<nama1|nama2>*
 ⪩ .jadian
 ⪩ .terima
 ⪩ .tolak
 ⪩ .putus
 ⪩ .cekpasangan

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
 ⪩ .pintar 🅛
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
 ⪩ .ngentod 🅛
 ⪩ .ngentot
 ⪩ .monyet
 ⪩ .mastah
 ⪩ .newbie
 ⪩ .bangsat
 ⪩ .bangke
 ⪩ .sange
 ⪩ .sangean 🅛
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

 \\\`🎨 乂 𝐜 𝐫 𝐞 𝐚 𝐭 𝐢 𝐯 𝐞 乂\\\`
 ⪩ .animegirl 🅛
 ⪩ .carbonify 🅛
 ⪩ .fakecall
 ⪩ .bratgenerator 🅛
 ⪩ .pak-ustad
 ⪩ .ngl 🅛
 ⪩ .togura 🅛
 ⪩ .fakeml *<reply gambar + nickname>*
 ⪩ .fakeff *<template|nama>*
 ⪩ .fakedana *<nominal simulasi>*
 ⪩ .fakestory *<reply foto + username|caption>*

 \\\`乂 𝐡 𝐨 𝐰 - 𝐭 𝐨 - 𝐮 𝐬 𝐞 乂\\\`
 ⪩ .allmenu     < show all fitur >
 ⪩ .bugmenu   < show fitur bug > 🅛
 ⪩ .request     < show and req> 🅛
 ⪩ .buysc  < script and price >
 ⪩ .cpanel    < create panel >
 ⪩ .owner  < contact wa dev >
 ⪩ .developer   < creator script >

 \\\`乂 𝐩 𝐨 𝐩 𝐮 𝐥 𝐚 𝐫 - 𝐦 𝐞 𝐧 𝐮 乂\\\`
 ⪩ .polling *<custom polling>* 🅛
 ⪩ .bugmenu   < main script > 🅛
 ⪩ .addcase   <  add fitur > 🅛
 ⪩ .upch   < upedia ke ch > 🅛
 ⪩ .swdl    < status downloader > 🅛
 ⪩ .swgrup   < up story in group >
 ⪩ .delswgc < hapus sw grup terakhir > 🅛
 ⪩ .sticker  < img to sticker > 🅛
 ⪩ .brat    < text to sticker > 🅛
 ⪩ .getpp     < get pp user >
 ⪩ .payment  < setting payment >
 ⪩ .ytmp3   < dl audio youtube > 🅛
 ⪩ .tagall  < mention all user gb >
 ⪩ .play      < search youtube > 🅛
 ⪩ .music     < search/download music >
 ⪩ .spsearch  < search Spotify > 🅛
 ⪩ .spdl      < download Spotify > 🅛
 ⪩ .play2     < Rich music player > 🅛
 ⪩ .tiktok    < tiktok downloader > 🅛
 ⪩ .instagram   < ig downloader >
 ⪩ .twitter  < twitter downloader > 🅛
\`
                    },

                    nativeFlowMessage: {
                        messageParamsJson: JSON.stringify({
                            limited_time_offer: {
                                text: "'XnalzNotDev'",
                                url: "https://t.me/XnalzNotDev",
                                copy_code: "𝐬𝐜𝐫𝐢𝐩𝐭 𝐛𝐲 𝐱𝐧𝐚𝐥𝐳𝐧𝐨𝐭𝐝𝐞𝐯",
                                expiration_time: Date.now() + 86400000
                            },
                            bottom_sheet: {
                                in_thread_buttons_limit: 2,
                                divider_indices: [1,2,3,4,5,6,7,8,999],
                                list_title: "Xeryuu • Md ⛈️",
                                button_title: "⛈️✨ Select Menu"
                            }
                        }),

                        buttons: [
                            {
                                name: "cta_url",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "Contact Developer",
                                    url: "https://whatsapp.com/channel/0029VbCk3rBGpLHUU4DYtT1e"
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "⛈️ Allmenu (Image)",
                                    id: \`\${prefix}allmenu\`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "⌞愛⌝ Back Menu ⛈️",
                                    id: \`\${prefix}menu\`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "⌞愛⌝ Bug Fitur ⛈️",
                                    id: \`\${prefix}bugmenu\`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "⌞愛⌝ Buy Script ⛈️",
                                    id: \`\${prefix}buysc\`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                     display_text: "⌞愛⌝ Game Menu ⛈️",
                                     id: \`\${prefix}gamemenu\`})
                            },
                            {
                              name: "quick_reply",
                              buttonParamsJson: JSON.stringify({
                              display_text: "⌞愛⌝ Rpg Menu ⛈️",
                              id: \`\${prefix}rpgmenu\`
                              })
                            },
                            {
                              name: "quick_reply",
                              buttonParamsJson: JSON.stringify({
                              display_text: "⌞愛⌝ Primbon Menu ⛈️",
                              id: \`\${prefix}primbonmenu\`
                              })
                            },
                            {
                              name: "quick_reply",
                              buttonParamsJson: JSON.stringify({
                              display_text: "⌞愛⌝ Editing Menu ⛈️",
                              id: \`\${prefix}editingmenu\`
                              })
                            },
                            {
                              name: "quick_reply",
                              buttonParamsJson: JSON.stringify({
                              display_text: "⌞愛⌝ Stalk Menu ⛈️",
                              id: \`\${prefix}stalkmenu\`
                              })
                            },
                            {
                              name: "quick_reply",
                              buttonParamsJson: JSON.stringify({
                              display_text: "⌞愛⌝ Berita Menu ⛈️",
                              id: \`\${prefix}beritamenu\`
                              })
                            },
                            {
                              name: "quick_reply",
                              buttonParamsJson: JSON.stringify({
                              display_text: "⌞愛⌝ Ephoto Menu ⛈️",
                              id: \`\${prefix}ephotomenu\`
                              })
                            },
                            {
                             name: "quick_reply",
                             buttonParamsJson: JSON.stringify({
                             display_text: "⌞愛⌝ Islamic Menu ⛈️",
                             id: \`\${prefix}islamicmenu\`
                               })
                             },

                             {
                              name: "quick_reply",
                              buttonParamsJson: JSON.stringify({
                              display_text: "⌞愛⌝ Quotes Menu ⛈️",
                              id: \`\${prefix}quotesmenu\`
                                })
                              },

                              {
                               name: "quick_reply",
                               buttonParamsJson: JSON.stringify({
                               display_text: "⌞愛⌝ Convert Menu ⛈️",
                               id: \`\${prefix}convertmenu\`
                                })
                               },

                               {
                               name: "quick_reply",
                               buttonParamsJson: JSON.stringify({
                               display_text: "⌞愛⌝ Fun Menu ⛈️",
                               id: \`\${prefix}funmenu\`
                               })
                               },

                               {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                display_text: "⌞愛⌝ Maker Menu ⛈️",
                                id: \`\${prefix}makermenu\`
                                })
                               },

                              {
                                name: "cta_url",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "⌞愛⌝ Saluran Developer 👤",
                                    url: "https://whatsapp.com/channel/0029VbCk3rBGpLHUU4DYtT1e"
                                })
                            }
                        ]
                    },

                    contextInfo: {
                        forwardingScore: 999,
                        isForwarded: true,
                        forwardedNewsletterMessageInfo: {
                            newsletterName: "$ cd ./root/¡χηαℓz¿ 彡",
                            newsletterJid: "120363426041078526@newsletter",
                            serverMessageId: 1
                        }
                    }

                })
            }
        }
    }, { quoted: lol });

    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
await sendLocalMenuAudio(m);
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:menudetail2",
  commands: ["menudetail2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
