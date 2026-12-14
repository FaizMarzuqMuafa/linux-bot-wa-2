import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "allmenu":
{

try {
    await conn.sendMessage(m.chat, {
        sticker: { url: './media/Xeryuu-MD V15 @xnalz.webp' }
    }, { quoted: m });
    await new Promise(resolve => setTimeout(resolve, 1000));
} catch (stickerError) {
    console.error('[MENU STICKER ERROR]', stickerError.message);
}
const randomThumb = projectPath('media', 'xeryuu-hd.jpg')
const media = await prepareWAMessageMedia(
{ image: fs.readFileSync(randomThumb) },
{ upload: conn.waUploadToServer }
)
let menu = \`👋 Hai *\${greeting()}* \${pushname}!
Bot WhatsApp ini dibuat oleh *XnalzNotDev* untuk membantu tools, manajemen grup, dan berbagai fitur lainnya.\`
const allMenuNavigationDefs = [
    ['↩️ Back Menu', 'menu', 'Kembali ke menu utama'],
    ['🦠 Bug Fitur', 'bugmenu', 'Bug menu and crash payload'],
    ['🛒 Buy Script', 'buysc', 'Informasi pembelian script'],
    ['🎮 Game Menu', 'gamemenu', 'Daftar permainan'],
    ['🛍️ Website Store', 'store', 'Katalog layanan dan produk'],
    ['⚔️ RPG Menu', 'rpgmenu', 'Permainan role-playing'],
    ['🔮 Primbon Menu', 'primbonmenu', 'Menu primbon'],
    ['🎨 Editing Menu', 'editingmenu', 'Fitur pengeditan media'],
    ['🔎 Stalk Menu', 'stalkmenu', 'Pencarian informasi publik'],
    ['📰 Berita Menu', 'beritamenu', 'Informasi dan berita'],
    ['🖼️ Ephoto Menu', 'ephotomenu', 'Efek foto dan teks'],
    ['🕌 Islamic Menu', 'islamicmenu', 'Fitur islami'],
    ['💬 Quotes Menu', 'quotesmenu', 'Kumpulan kutipan'],
    ['🔄 Convert Menu', 'convertmenu', 'Konversi file dan media'],
    ['🎭 Fun Menu', 'funmenu', 'Hiburan dan permainan ringan'],
    ['🧩 Maker Menu', 'makermenu', 'Generator konten'],
    ['⚽ Football Menu', 'footballmenu', 'Berita sepak bola dan skor pertandingan'],
    ['📣 Saluran Developer', 'saluran', 'Informasi saluran developer']
  ];
  const xeryuuCategoryDefs = [
      ['🤖 AI', 'ai'],
      ['✨ Ajaib', 'ajaib'],
      ['🎌 Anime', 'anime'],
      ['🌏 Dunia', 'dunia'],
      ['🧰 Ekstra', 'ekstra'],
      ['🎲 Fun', 'fun'],
      ['🎮 Game', 'game'],
      ['👥 Grup', 'group'],
      ['🎨 Kreasi', 'kreasi'],
      ['🌐 Live', 'live'],
      ['🎧 SpotifyLive', 'spotifylive'],
      ['⚔️ RPG Live', 'rpglive'],
      ['🛠️ ToolsLive', 'toolslive'],
      ['📌 Utama', 'main'],
      ['🧑 NPC', 'npc'],
      ['👑 Owner', 'owner'],
      ['🖥️ Panel', 'panel'],
      ['🧮 Praktis', 'praktis'],
      ['🗡️ RPG', 'rpg'],
      ['📣 Saluran', 'saluran'],
      ['🧩 Stiker', 'sticker'],
      ['⚙️ Sistem', 'system'],
      ['🔎 Tools & OSINT', 'tools'],
      ['⬇️ Downloader', 'unduh']
    ];
    const readFeatureIntegration = () => {
      // File laporan ini opsional. Dibaca sekali lalu di-cache supaya tidak membanjiri log
      // (sebelumnya dibaca ulang + warning dicetak untuk setiap tombol kategori).
      const cache = global.__xeryuuFeatureIntegrationCache || (global.__xeryuuFeatureIntegrationCache = { at: 0, data: null });
      if (Date.now() - cache.at < 60000) return cache.data;
      cache.at = Date.now();
      cache.data = null;
      try {
        cache.data = JSON.parse(fs.readFileSync(projectPath('library', 'database', 'XERYUU-FEATURES-INTEGRATION.json'), 'utf8'));
      } catch (error) {
        // ENOENT = file memang belum dibuat; menu otomatis memakai daftar dari plugin.
        if (error?.code !== 'ENOENT' && !global.__xeryuuFeatureIntegrationWarned) {
          global.__xeryuuFeatureIntegrationWarned = true;
          console.warn('[MENU CATEGORY ROUTING] Gagal membaca kategori fitur:', error?.message || error);
        }
      }
      return cache.data;
    };
    const featureCategoryButtonId = (category) => {
      try {
        const featureData = readFeatureIntegration();
        const commands = featureData?.featureMenuCategories?.[category];
        if (Array.isArray(commands) && commands.length > 0 && commands.length <= 5) {
          const directCommand = String(commands[0] || '').trim().replace(/^[.!/]/, '');
          if (directCommand) return String(prefix || '.') + directCommand;
        }
      } catch (error) {
        // data laporan tidak valid: pakai rute default di bawah
      }
      return String(prefix || '.') + 'xeryuufeatures ' + category;
    };
  const allMenuSections = [
    {
      title: 'Navigasi Menu',
      rows: allMenuNavigationDefs.map(([title, command, description]) => ({
        title,
        description,
        id: \`\${prefix}\${command}\`
      }))
    },
    {
      title: 'Kategori Fitur',
      rows: xeryuuCategoryDefs.map(([title, category]) => ({
        title,
        description: category === 'rpg' ? 'Buka daftar lengkap dari RPG Menu' : \`Lihat seluruh command kategori \${category}\`,
        id: category === 'rpg' ? \`\${prefix}rpgmenu\` : featureCategoryButtonId(category)
      }))
    }
  ];
  const msg = generateWAMessageFromContent(m.chat, {
viewOnceMessage: {
message: {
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

header: {
hasMediaAttachment: true,
imageMessage: media.imageMessage
},

body: {
text: menu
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

乂 *Keterangan* 乂
🅟 = Premium (khusus user premium)
🅛 = Limit (memakai 5 limit per command)
Tanpa tanda = gratis (game, RPG, menu)

\\\`🤖 乂 𝐚 𝐢 & 𝐜 𝐡 𝐚 𝐭 乂\\\`
 ⪩ .addai 🅛
 ⪩ .agent 🅛
 ⪩ .aihyper 🅛
 ⪩ .aim 🅛
 ⪩ .aimenu 🅛
 ⪩ .aimshooter 🅛
 ⪩ .airealtime 🅛
 ⪩ .aiimg 🅛
 ⪩ .animebrat 🅛
 ⪩ .bard 🅛
 ⪩ .chatgpt2 🅛
 ⪩ .claude 🅛
 ⪩ .checkerror 🅛
 ⪩ .fixerror 🅛
 ⪩ .copilotthink 🅛
 ⪩ .createimg 🅛
 ⪩ .dolphin 🅛
 ⪩ .edithair 🅛
 ⪩ .editimage 🅛
 ⪩ .editimg 🅛
 ⪩ .epsilon 🅛
 ⪩ .felo 🅛
 ⪩ .flux 🅛
 ⪩ .gemini 🅛
 ⪩ .ghibli 🅛
 ⪩ .gita 🅛
 ⪩ .gpt 🅛
 ⪩ .gptprompt 🅛
 ⪩ .imageprompt 🅛
 ⪩ .imgprompt 🅛
 ⪩ .jadikomik 🅛
 ⪩ .jeeves 🅛
 ⪩ .kurumi 🅛
 ⪩ .luma 🅛
 ⪩ .metaai 🅛
 ⪩ .muslim-ai 🅛
 ⪩ .nsfwcheck 🅛
 ⪩ .openai 🅛
 ⪩ .ai 🅛
 ⪩ .paimon 🅛
 ⪩ .petimg 🅛
 ⪩ .petvid 🅛
 ⪩ .powerbrain 🅛
 ⪩ .publicai 🅛
 ⪩ .quillbot 🅛
 ⪩ .sonu3 🅛
 ⪩ .toai 🅛
 ⪩ .aivid 🅛
 ⪩ .upscale 🅛
 ⪩ .tomoai 🅛
 ⪩ .richaim 🅛
 ⪩ .autorespesan 🅛
 ⪩ .xnalzAirespon 🅛
 ⪩ .waguri 🅛
 ⪩ .ttsanime 🅛
 ⪩ .tts 🅛
 ⪩ .chatgpt 🅛
 ⪩ .xnalz
 ⪩ .google 🅛
 ⪩ .anime 🅛
 ⪩ .loker 🅛
 ⪩ .ytsearch 🅛
 ⪩ .happymod 🅛
 ⪩ .weather 🅛
 ⪩ .agen 🅛
 ⪩ .cai 🅛
 ⪩ .cekai 🅛
 ⪩ .cerita 🅛
 ⪩ .dion 🅛
 ⪩ .duckai 🅛
 ⪩ .fishai 🅛
 ⪩ .imagine 🅛
 ⪩ .kimi 🅛
 ⪩ .ocr 🅛
 ⪩ .parafrase 🅛
 ⪩ .sologo 🅛
 ⪩ .stt 🅛

\\\`🎵 乂 𝐭 𝐢 𝐤 𝐭 𝐨 𝐤 乂\\\`
 ⪩ .douyin 🅛
 ⪩ .tiktok2 🅛
 ⪩ .tiktokaudio 🅛
 ⪩ .tiktokvideo 🅛
 ⪩ .ttsearch 🅛
 ⪩ .ttfoto 🅛
 ⪩ .tiktokscroll 🅛
 ⪩ .tiktokscrollhtml 🅛
 ⪩ .tttrend 🅛
 ⪩ .tiktokslide 🅛
 ⪩ .tiktok 🅛
 ⪩ .tiktokmp3 🅛
 ⪩ .tiktokptv 🅛
 ⪩ .capcut 🅛
 ⪩ .douyindl 🅛
 ⪩ .tt 🅛
 ⪩ .ttaudio 🅛
 ⪩ .ttdl 🅛
 ⪩ .ttmp3 🅛
 ⪩ .ttscrollcheck 🅛
 ⪩ .ttscrollclose 🅛
 ⪩ .ttscrollnext 🅛
 ⪩ .ttscrollprev 🅛
 ⪩ .ttscrollrefresh 🅛
 ⪩ .ttscrollsearch 🅛
 ⪩ .ttslide 🅛
 ⪩ .ttvideo 🅛

\\\`📱 乂 𝐬 𝐨 𝐜 𝐢 𝐚 𝐥 - 𝐦 𝐞 𝐝 𝐢 𝐚 乂\\\`
 ⪩ .ig 🅛
 ⪩ .pindl 🅛
 ⪩ .pinterest 🅛
 ⪩ .pixiv 🅛
 ⪩ .rednote 🅛
 ⪩ .sharechat 🅛
 ⪩ .twittervid 🅛
 ⪩ .weibo 🅛
 ⪩ .x 🅛
 ⪩ .xiaohongshu 🅛
 ⪩ .xiaoying 🅛
 ⪩ .yingke 🅛
 ⪩ .facebook 🅛
 ⪩ .twitter 🅛
 ⪩ .threads 🅛
 ⪩ .reddit 🅛
 ⪩ .snapchat 🅛
 ⪩ .ifunny
 ⪩ .likee 🅛
 ⪩ .telegram 🅛
 ⪩ .tumblr 🅛
 ⪩ .bluesky 🅛
 ⪩ .fb 🅛
 ⪩ .fbdl 🅛
 ⪩ .igdl 🅛
 ⪩ .pindown 🅛
 ⪩ .pinterestdl 🅛
 ⪩ .pinterestvideo 🅛
 ⪩ .pixivdl 🅛
 ⪩ .redditdl 🅛
 ⪩ .threadsdl 🅛

\\\`🎬 乂 𝐯 𝐢 𝐝 𝐞 𝐨 - 𝐩 𝐥 𝐚 𝐭 𝐟 𝐨 𝐫 𝐦 乂\\\`
 ⪩ .bilibili 🅛
 ⪩ .capcutdl 🅛
 ⪩ .febspot 🅛
 ⪩ .imdb 🅛
 ⪩ .ixigua 🅛
 ⪩ .izlesene 🅛
 ⪩ .kuaishou 🅛
 ⪩ .meipai 🅛
 ⪩ .miaopai 🅛
 ⪩ .sohutv 🅛
 ⪩ .streamable 🅛
 ⪩ .terabox 🅛
 ⪩ .teraboxdl 🅛
 ⪩ .espn 🅛
 ⪩ .dailymotion 🅛
 ⪩ .vimeo 🅛
 ⪩ .blibli 🅛
 ⪩ .sina 🅛

\\\`🎵 乂 𝐦 𝐮 𝐬 𝐢 𝐜 乂\\\`
 ⪩ .apple 🅛
 ⪩ .applemusic 🅛
 ⪩ .bandcamp 🅛
 ⪩ .spotifydl 🅛
 ⪩ .spotifysearch 🅛
 ⪩ .youtube 🅛
 ⪩ .ytmp2 🅛
 ⪩ .zingmp3 🅛
 ⪩ .installtemanightcore 🅛
 ⪩ .lirik 🅛
 ⪩ .playch 🅟
 ⪩ .suaraindonesia 🅛
 ⪩ .spotify 🅛
 ⪩ .applesearch 🅛
 ⪩ .carimusik 🅛
 ⪩ .ytmp3 🅛
 ⪩ .ytmp4 🅛
 ⪩ .play 🅛
 ⪩ .soundcloud 🅛
 ⪩ .mixcloud 🅛
 ⪩ .applemusicdl 🅛
 ⪩ .bandcampdl 🅛
 ⪩ .guesssong
 ⪩ .lyrics 🅛
 ⪩ .play2 🅛
 ⪩ .rspotify 🅛
 ⪩ .song 🅛
 ⪩ .spotifyfind 🅛
 ⪩ .spotifymp3 🅛
 ⪩ .spotifyrich 🅛

\\\`📌 乂 𝐥 𝐚 𝐢 𝐧 𝐧 𝐲 𝐚 乂\\\`
 ⪩ .download 🅛
 ⪩ .9gag 🅛
 ⪩ .accall 🅛
 ⪩ .addalya 🅛
 ⪩ .addhyd 🅛
 ⪩ .ah 🅛
 ⪩ .aio 🅛
 ⪩ .ana 🅛
 ⪩ .anonymous 🅛
 ⪩ .art 🅛
 ⪩ .belisewa
 ⪩ .bitchute 🅛
 ⪩ .bts 🅛
 ⪩ .bug 🅛
 ⪩ .car 🅛
 ⪩ .cartoon 🅛
 ⪩ .cepat 🅛
 ⪩ .clc 🅛
 ⪩ .configurewings 🅛
 ⪩ .delrules 🅛
 ⪩ .dongeng 🅛
 ⪩ .earrape 🅛
 ⪩ .editingmenu 🅛
 ⪩ .ephotomenu 🅛
 ⪩ .exo 🅛
 ⪩ .gremory 🅛
 ⪩ .hacker 🅛
 ⪩ .hd2select 🅛
 ⪩ .hh 🅛
 ⪩ .highway 🅛
 ⪩ .hipi 🅛
 ⪩ .istirahat 🅛
 ⪩ .isuzu 🅛
 ⪩ .join 🅛
 ⪩ .kaga 🅛
 ⪩ .kel 🅛
 ⪩ .keneki 🅛
 ⪩ .kiirmkech 🅛
 ⪩ .kik 🅛
 ⪩ .laz 🅛
 ⪩ .lemonmail 🅛
 ⪩ .linkedin 🅛
 ⪩ .listid 🅛
 ⪩ .listonline
 ⪩ .listp 🅟
 ⪩ .masasubur 🅛
 ⪩ .mbim 🅛
 ⪩ .mountain 🅛
 ⪩ .mute2 🅛
 ⪩ .nationalvideo 🅛
 ⪩ .nglgenerator 🅛
 ⪩ .pentol 🅛
 ⪩ .pokemon 🅛
 ⪩ .primbonmenu 🅛
 ⪩ .profil 🅛
 ⪩ .prosses 🅛
 ⪩ .ptv 🅛
 ⪩ .qq 🅛
 ⪩ .rch2 🅛
 ⪩ .rekonise 🅛
 ⪩ .rules
 ⪩ .rumble 🅛
 ⪩ .salam 🅛
 ⪩ .satanic 🅛
 ⪩ .scavenge 🅛
 ⪩ .scrapr 🅛
 ⪩ .serfikat 🅛
 ⪩ .sertifikatjawa 🅛
 ⪩ .sewabomenu
 ⪩ .sifat 🅛
 ⪩ .slazada 🅛
 ⪩ .space 🅛
 ⪩ .spaceshooter 🅛
 ⪩ .startwings 🅛
 ⪩ .storyedit 🅛
 ⪩ .storyedit2 🅛
 ⪩ .storyfilm 🅛
 ⪩ .sub2unlock 🅛
 ⪩ .sutt 🅛
 ⪩ .swgc2 🅛
 ⪩ .taliwangke 🅛
 ⪩ .ted 🅛
 ⪩ .tejina 🅛
 ⪩ .tfitem 🅛
 ⪩ .tgbind 🅛
 ⪩ .tqto 🅛
 ⪩ .ttc 🅛
 ⪩ .ular 🅛
 ⪩ .unlimited-v2 🅟
 ⪩ .unlimited1 🅛
 ⪩ .updatelist 🅛
 ⪩ .8upload 🅛
 ⪩ .amfind 🅛
 ⪩ .antidana 🅛
 ⪩ .antiphising 🅛
 ⪩ .barcode 🅛
 ⪩ .caption 🅛
 ⪩ .cekidgc 🅛
 ⪩ .cekmail 🅛
 ⪩ .compress 🅛
 ⪩ .compress2 🅛
 ⪩ .copyid 🅛
 ⪩ .crm2 🅛
 ⪩ .enc2 🅛
 ⪩ .encrypt 🅛
 ⪩ .erase 🅛
 ⪩ .fetch 🅛
 ⪩ .kodebahasa 🅛
 ⪩ .nftoken 🅛
 ⪩ .pesanmail 🅛
 ⪩ .ppwa 🅛
 ⪩ .qrcode 🅛
 ⪩ .rbg 🅛
 ⪩ .rch 🅛
 ⪩ .savekontak2 🅛
 ⪩ .scanme 🅛
 ⪩ .source 🅛
 ⪩ .sprem 🅛
 ⪩ .tempmail 🅛
 ⪩ .tiktokboost 🅛
 ⪩ .tofile 🅛
 ⪩ .tolink 🅛
 ⪩ .tth 🅛
 ⪩ .ttnotif 🅛
 ⪩ .uploadgh 🅛
 ⪩ .upvidey 🅛
 ⪩ .whatmusic 🅛
 ⪩ .whatmusic2 🅛
 ⪩ .pin
 ⪩ .mediafire 🅛
 ⪩ *[.downloadmenu untuk lainnya]*
 ⪩ .$ 🅛
 ⪩ .ad 🅛
 ⪩ .akun 🅛
 ⪩ .android1-get 🅛
 ⪩ .anime-gen 🅛
 ⪩ .anon 🅛
 ⪩ .anonymouschat 🅛
 ⪩ .artitarot 🅛
 ⪩ .asupan 🅛
 ⪩ .barandom 🅛
 ⪩ .benefitpartner 🅛
 ⪩ .bilibilidl 🅛
 ⪩ .bin 🅛
 ⪩ .bl 🅛
 ⪩ .bluearchive-char 🅛
 ⪩ .bocil 🅛
 ⪩ .buatgrup 🅛
 ⪩ .buatsaluran 🅛
 ⪩ .carigrup 🅛
 ⪩ .carousel 🅛
 ⪩ .cecanchina 🅛
 ⪩ .cecanindo 🅛
 ⪩ .cecanjepang 🅛
 ⪩ .cecankorea 🅛
 ⪩ .cecanthai 🅛
 ⪩ .cecanvietnam 🅛
 ⪩ .ceksekolah 🅛
 ⪩ .changeleft 🅛
 ⪩ .chop 🅛
 ⪩ .chords 🅛
 ⪩ .cn 🅛
 ⪩ .countrystalk 🅛
 ⪩ .credits 🅛
 ⪩ .custompolling 🅛
 ⪩ .daftar 🅛
 ⪩ .delayinvishard 🅛
 ⪩ .depo 🅛
 ⪩ .dlstatus 🅛
 ⪩ .donate 🅛
 ⪩ .downloadmenu 🅛
 ⪩ .ev 🅛
 ⪩ .ewepaksa 🅛
 ⪩ .forclose 🅛
 ⪩ .forclose-blank 🅛
 ⪩ .fth 🅛
 ⪩ .gag 🅛
 ⪩ .gag2 🅛
 ⪩ .gag2watch 🅛
 ⪩ .hapussaluran 🅛
 ⪩ .ht 🅛
 ⪩ .infotourney 🅛
 ⪩ .installtemastellar 🅛
 ⪩ .instaltemabiling 🅛
 ⪩ .instaltemaenigma 🅛
 ⪩ .itsme 🅛
 ⪩ .jadisexy 🅛
 ⪩ .jadwalbola 🅛
 ⪩ .lacaknomor 🅛
 ⪩ .lahelu 🅛
 ⪩ .lb 🅛
 ⪩ .limit
 ⪩ .link 🅛
 ⪩ .linode2gb 🅛
 ⪩ .listown 🅛
 ⪩ .listredem 🅛
 ⪩ .lobyff 🅛
 ⪩ .mangatoon 🅛
 ⪩ .mcpedl 🅛
 ⪩ .meme 🅛
 ⪩ .mf 🅛
 ⪩ .mission 🅛
 ⪩ .missions 🅛
 ⪩ .movieku 🅛
 ⪩ .murrotal
 ⪩ .musicmaker 🅛
 ⪩ .muslimai
 ⪩ .nerdfont-ambil 🅛
 ⪩ .ngentod 🅛
 ⪩ .ngeroket 🅛
 ⪩ .nomerhoki 🅛
 ⪩ .npm 🅛
 ⪩ .nyampah 🅛
 ⪩ .oke.ru 🅛
 ⪩ .openbo 🅛
 ⪩ .pakai 🅛
 ⪩ .pddikti 🅛
 ⪩ .pintar 🅛
 ⪩ .potensipenyakit 🅛
 ⪩ .ramalnasib 🅛
 ⪩ .rawat 🅛
 ⪩ .readvo 🅛
 ⪩ .rwm 🅛
 ⪩ .s 🅛
 ⪩ .sangean 🅛
 ⪩ .saweria 🅛
 ⪩ .sc 🅛
 ⪩ .searchthatsong 🅛
 ⪩ .sedotkuota 🅛
 ⪩ .semua2 🅛
 ⪩ .semuamenu 🅛
 ⪩ .sf 🅛
 ⪩ .shopeedl 🅛
 ⪩ .sifatusahabisnis 🅛
 ⪩ .simi 🅛
 ⪩ .spamcallvideo 🅛
 ⪩ .spampairing 🅛
 ⪩ .spdl 🅛
 ⪩ .speed 🅛
 ⪩ .spsearch 🅛
 ⪩ .star 🅛
 ⪩ .stfjawa 🅛
 ⪩ .swgrup2 🅛
 ⪩ .tas 🅛
 ⪩ .tbdl 🅛
 ⪩ .text2img 🅛
 ⪩ .text2img3 🅛
 ⪩ .tgstatus 🅛
 ⪩ .tt2 🅛
 ⪩ .turu 🅛
 ⪩ .uinstalltema 🅛
 ⪩ .ukhty 🅛
 ⪩ .unafk
 ⪩ .videy 🅛
 ⪩ .wastalk 🅛
 ⪩ .wm 🅛
 ⪩ .zodiac 🅛

\\\`🖼️ 乂 𝐬 𝐭 𝐢 𝐜 𝐤 𝐞 𝐫 & 𝐜 𝐨 𝐧 𝐯 𝐞 𝐫 𝐭 乂\\\`
 ⪩ .convert 🅛
 ⪩ .convertmenu 🅛
 ⪩ .rtourl 🅛
 ⪩ .send1xlihat 🅛
 ⪩ .sfile 🅛
 ⪩ .stickertoimg 🅛
 ⪩ .todubai 🅛
 ⪩ .tokamboja 🅛
 ⪩ .toko 🅛
 ⪩ .toukachan 🅛
 ⪩ .toviewonce 🅛
 ⪩ .toimg 🅛
 ⪩ .tgsticker 🅛
 ⪩ .sticker 🅛
 ⪩ .take 🅛
 ⪩ .smeme 🅛
 ⪩ .tiktoksticker 🅛
 ⪩ .anya 🅛
 ⪩ .attp2 🅛
 ⪩ .attp3 🅛
 ⪩ .audiosticker 🅛
 ⪩ .bratanime 🅛
 ⪩ .bratcewek 🅛
 ⪩ .bratextra 🅛
 ⪩ .bratgif 🅛
 ⪩ .bratgojo 🅛
 ⪩ .bratgojovid 🅛
 ⪩ .bratgreen 🅛
 ⪩ .brathd 🅛
 ⪩ .bratlocal 🅛
 ⪩ .bratmenu 🅛
 ⪩ .bratpatrick 🅛
 ⪩ .bratsquidward 🅛
 ⪩ .brattext 🅛
 ⪩ .bratvermeil 🅛
 ⪩ .bratvermeilvid 🅛
 ⪩ .bratvid2 🅛
 ⪩ .bratwarna 🅛
 ⪩ .bratwhite 🅛
 ⪩ .linesticker 🅛
 ⪩ .memesticker 🅛
 ⪩ .mixemoji 🅛
 ⪩ .outline 🅛
 ⪩ .pinpack 🅛
 ⪩ .qcstc 🅛
 ⪩ .reaksi 🅛
 ⪩ .sgif 🅛
 ⪩ .smeme-animated 🅛
 ⪩ .smemevideo 🅛
 ⪩ .sp 🅛
 ⪩ .stickergif 🅛
 ⪩ .stickerly 🅛
 ⪩ .stickermeme 🅛
 ⪩ .stickerpack 🅛
 ⪩ .stikwiki 🅛
 ⪩ .stly 🅛
 ⪩ .tenor 🅛
 ⪩ .to1xlihat 🅛
 ⪩ .tobugil 🅛
 ⪩ .tofigurav2 🅛
 ⪩ .tofigurav3 🅛
 ⪩ .tofigure2 🅛
 ⪩ .tohd 🅛
 ⪩ .toptt 🅛
 ⪩ .tosexy 🅛
 ⪩ .totelanjang 🅛
 ⪩ .tovideo 🅛
 ⪩ .tovoice 🅛
 ⪩ .ttp 🅛
 ⪩ .vnote 🅛

\\\`✍️ 乂 𝐭 𝐞 𝐱 𝐭 - 𝐬 𝐭 𝐲 𝐥 𝐞 乂\\\`
 ⪩ .attp 🅛
 ⪩ .nulis 🅛
 ⪩ .iqccustom 🅛
 ⪩ .iqc 🅛
 ⪩ .bratjalan 🅛
 ⪩ .brat 🅛
 ⪩ .bratvid 🅛

\\\`💬 乂 𝐪 𝐮 𝐨 𝐭 𝐞 & 𝐬 𝐞 𝐚 𝐫 𝐜 𝐡 乂\\\`
 ⪩ .createquote
 ⪩ .qc 🅛
 ⪩ .searchsticker 🅛

\\\`📱 乂 𝐦 𝐞 𝐬 𝐬 𝐚 𝐠 𝐞 & 𝐠 𝐫 𝐨 𝐮 𝐩 乂\\\`
 ⪩ .delswgc 🅛
 ⪩ .swgc
 ⪩ .swdl2 🅛
 ⪩ .send 🅛
 ⪩ .ambil 🅛
 ⪩ .copyme 🅛
 ⪩ .copy 🅛
 ⪩ .spamtag 🅛
 ⪩ .tag
 ⪩ .totag 🅛

\\\`🎞️ 乂 𝐦 𝐞 𝐝 𝐢 𝐚 乂\\\`
 ⪩ .videonote 🅛
 ⪩ .photolive 🅛
 ⪩ .fotolive 🅛
 ⪩ .quoted 🅛
 ⪩ .voice 🅛
 ⪩ .tomedia 🅛
 ⪩ .polling 🅛
 ⪩ .rvo 🅛
 ⪩ .rvo2 🅛
 ⪩ .reactspam 🅛
 ⪩ .tofigure 🅛
 ⪩ .fakestory
 ⪩ .tomaid 🅛
 ⪩ .hijabkan 🅛
 ⪩ .botak 🅛
 ⪩ .edit 🅛
 ⪩ .paustad 🅛
 ⪩ .react 🅛
 ⪩ .reactch 🅛
 ⪩ .tovn 🅛
 ⪩ .tomp3 🅛
 ⪩ .toptv 🅛
 ⪩ .hd 🅛
 ⪩ .hd2 🅛
 ⪩ .bratimg 🅛
 ⪩ .bratbahlil 🅛

\\\`🔗 乂 𝐥 𝐢 𝐧 𝐤 & 𝐮 𝐭 𝐢 𝐥 𝐢 𝐭 𝐲 乂\\\`
 ⪩ .cekhoax 🅛
 ⪩ .limittools
 ⪩ .settoolslimit
 ⪩ .scrapeurl 🅛
 ⪩ .binary 🅛
 ⪩ .translate 🅛
 ⪩ .conves 🅛
 ⪩ .upch 🅛
 ⪩ .upch2 🅛
 ⪩ .tourl 🅛
 ⪩ .tourl2 🅛
 ⪩ .cekidch 🅛
 ⪩ .readmore 🅛
 ⪩ .idtolink
 ⪩ .ssweb 🅛
 ⪩ .toqr 🅛
 ⪩ .qr 🅛
 ⪩ .cekqr 🅛
 ⪩ .tinyurl 🅛
 ⪩ .fliptext 🅛
 ⪩ .styletext 🅛
 ⪩ .dbinary 🅛
 ⪩ .ebinary 🅛
 ⪩ .getbio
 ⪩ .ceknik 🅛
 ⪩ .gitclone
 ⪩ .absen 🅛
 ⪩ .academickit 🅛
 ⪩ .acak 🅛
 ⪩ .acakan 🅛
 ⪩ .acakurutan 🅛
 ⪩ .airminum 🅛
 ⪩ .ambulk 🅛
 ⪩ .ampremium 🅛
 ⪩ .anagram
 ⪩ .angkakata 🅛
 ⪩ .bagi 🅛
 ⪩ .balik 🅛
 ⪩ .bandingharga 🅛
 ⪩ .bandingkan-hp 🅛
 ⪩ .bangunruang 🅛
 ⪩ .baristeks 🅛
 ⪩ .base64 🅛
 ⪩ .belanja 🅛
 ⪩ .bensin 🅛
 ⪩ .berapahari 🅛
 ⪩ .biner 🅛
 ⪩ .bio 🅛
 ⪩ .bmi 🅛
 ⪩ .bmr 🅛
 ⪩ .buatqr 🅛
 ⪩ .buku 🅛
 ⪩ .carboncode 🅛
 ⪩ .caribug 🅛
 ⪩ .casing 🅛
 ⪩ .catat 🅛
 ⪩ .catbox 🅛
 ⪩ .cekban 🅛
 ⪩ .cekgc 🅛
 ⪩ .cekpass 🅛
 ⪩ .cekxl 🅛
 ⪩ .channelid 🅛
 ⪩ .cicilan 🅛
 ⪩ .circle 🅛
 ⪩ .cjstoesm 🅛
 ⪩ .codekit 🅛
 ⪩ .converter 🅛
 ⪩ .countdown 🅛
 ⪩ .cs 🅛
 ⪩ .cscheck 🅛
 ⪩ .d 🅛
 ⪩ .dafont 🅛
 ⪩ .daftartugas 🅛
 ⪩ .dasbor 🅛
 ⪩ .delpp 🅛
 ⪩ .deploy 🅛
 ⪩ .devtools 🅛
 ⪩ .diary 🅛
 ⪩ .diskon 🅛
 ⪩ .dns 🅛
 ⪩ .dompet 🅛
 ⪩ .emailsementara 🅛
 ⪩ .emojitoanimasi 🅛
 ⪩ .emojitoimage 🅛
 ⪩ .enc64 🅛
 ⪩ .encodekit 🅛
 ⪩ .enhance2 🅛
 ⪩ .enhancevid 🅛
 ⪩ .esmtocjs 🅛
 ⪩ .fancy 🅛
 ⪩ .financekit2 🅛
 ⪩ .fpbkpk 🅛
 ⪩ .gayahuruf 🅛
 ⪩ .getpaste 🅛
 ⪩ .ghsearch 🅛
 ⪩ .giveaway 🅛
 ⪩ .gsearch 🅛
 ⪩ .habit 🅛
 ⪩ .hafal 🅛
 ⪩ .hari 🅛
 ⪩ .harike 🅛
 ⪩ .hash 🅛
 ⪩ .hd3 🅛
 ⪩ .hex 🅛
 ⪩ .hijri 🅛
 ⪩ .hijriyah 🅛
 ⪩ .hitungipk 🅛
 ⪩ .hitungwrmlbb 🅛
 ⪩ .hpl 🅛
 ⪩ .ibadah
 ⪩ .igprofile 🅛
 ⪩ .imgtoprompt 🅛
 ⪩ .impian 🅛
 ⪩ .imt 🅛
 ⪩ .indodata 🅛
 ⪩ .inf 🅛
 ⪩ .instalookup 🅛
 ⪩ .invoicemaker 🅛
 ⪩ .ipk 🅛
 ⪩ .ipwho 🅛
 ⪩ .izen 🅛
 ⪩ .jadiurl 🅛
 ⪩ .jadwal 🅛
 ⪩ .jam 🅛
 ⪩ .jsonmin 🅛
 ⪩ .kalkulatormbg 🅛
 ⪩ .kalkulatorplus 🅛
 ⪩ .kamus 🅛
 ⪩ .karat 🅛
 ⪩ .kasir 🅛
 ⪩ .kecepatanlari 🅛
 ⪩ .kontras 🅛
 ⪩ .konversiwaktu 🅛
 ⪩ .langganan 🅛
 ⪩ .lembur 🅛
 ⪩ .listrik 🅛
 ⪩ .listtools 🅛
 ⪩ .lookup 🅛
 ⪩ .lorem 🅛
 ⪩ .luas 🅛
 ⪩ .mat 🅛
 ⪩ .mathkit 🅛
 ⪩ .mathrush
 ⪩ .matriks 🅛
 ⪩ .mock 🅛
 ⪩ .mood 🅛
 ⪩ .morse 🅛
 ⪩ .musikapaini 🅛
 ⪩ .nabung 🅛
 ⪩ .namaindo 🅛
 ⪩ .negara 🅛
 ⪩ .nf-gen 🅛
 ⪩ .nikparser 🅛
 ⪩ .osint 🅛
 ⪩ .pace 🅛
 ⪩ .packing 🅛
 ⪩ .pajakresto 🅛
 ⪩ .password 🅛
 ⪩ .paste 🅛
 ⪩ .pastebin 🅛
 ⪩ .patungan 🅛
 ⪩ .persen 🅛
 ⪩ .phisingataubukan 🅛
 ⪩ .pomodoro 🅛
 ⪩ .pp 🅛
 ⪩ .pph21 🅛
 ⪩ .prioritas 🅛
 ⪩ .provinsi 🅛
 ⪩ .pvideo 🅛
 ⪩ .pythagoras 🅛
 ⪩ .qrcustom 🅛
 ⪩ .qrwifi 🅛
 ⪩ .qwa 🅛
 ⪩ .read 🅛
 ⪩ .regextest 🅛
 ⪩ .removebg 🅛
 ⪩ .rep 🅛
 ⪩ .resepkonversi 🅛
 ⪩ .roi 🅛
 ⪩ .roman 🅛
 ⪩ .rumus 🅛
 ⪩ .sambungkata
 ⪩ .sandi 🅛
 ⪩ .screenshot 🅛
 ⪩ .selengkapnya 🅛
 ⪩ .seliisihtanggal 🅛
 ⪩ .semuagaya 🅛
 ⪩ .sendngl 🅛
 ⪩ .servis 🅛
 ⪩ .setbotnama 🅛
 ⪩ .shorten 🅛
 ⪩ .simpan 🅛
 ⪩ .singkatan 🅛
 ⪩ .sleepcalc 🅛
 ⪩ .slowmo 🅛
 ⪩ .snip 🅛
 ⪩ .sosmedkit 🅛
 ⪩ .speechtotext 🅛
 ⪩ .spldv 🅛
 ⪩ .stalkgc 🅛
 ⪩ .stat 🅛
 ⪩ .statdata 🅛
 ⪩ .stok 🅛
 ⪩ .stopwatch 🅛
 ⪩ .streak 🅛
 ⪩ .styleteks 🅛
 ⪩ .tabelkali 🅛
 ⪩ .tagihan 🅛
 ⪩ .takaran 🅛
 ⪩ .taksiranlahir 🅛
 ⪩ .tanya 🅛
 ⪩ .target 🅛
 ⪩ .tasbih
 ⪩ .teksinfo 🅛
 ⪩ .tempmail2 🅛
 ⪩ .terbilang 🅛
 ⪩ .textops 🅛
 ⪩ .thr 🅛
 ⪩ .tip 🅛
 ⪩ .titikimpas 🅛
 ⪩ .todo 🅛
 ⪩ .topdf 🅛
 ⪩ .topgame
 ⪩ .topng 🅛
 ⪩ .totext 🅛
 ⪩ .tovoicenote 🅛
 ⪩ .txt2qr 🅛
 ⪩ .uang 🅛
 ⪩ .ubahukuran 🅛
 ⪩ .ukuranfile 🅛
 ⪩ .umur 🅛
 ⪩ .unixtime 🅛
 ⪩ .unsur 🅛
 ⪩ .utang 🅛
 ⪩ .utilkit 🅛
 ⪩ .vercel 🅛
 ⪩ .videotranscribe 🅛
 ⪩ .viuprem 🅛
 ⪩ .wakit 🅛
 ⪩ .waktu 🅛
 ⪩ .warna 🅛
 ⪩ .webplus 🅛
 ⪩ .webtools 🅛
 ⪩ .wiki 🅛
 ⪩ .winkenhance 🅛
 ⪩ .wishlist 🅛
 ⪩ .write 🅛
 ⪩ .ytplay 🅛
 ⪩ .zakat

\\\`💰 乂 𝐫 𝐩 𝐠 & 𝐞 𝐜 𝐨 𝐧 𝐨 𝐦 𝐲 乂\\\`
 ⪩ .balance
 ⪩ .business
 ⪩ .claimbusiness
 ⪩ .loan
 ⪩ .repay
 ⪩ .tf
 ⪩ .kerja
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
 ⪩ .polisi 🅛
 ⪩ .roket 🅛
 ⪩ .selectskill
 ⪩ .cekskill
 ⪩ .makan
 ⪩ .tidur 🅛
 ⪩ .joinrpg
 ⪩ .exitrpg
 ⪩ .redeem
 ⪩ .mining
 ⪩ .nebang
 ⪩ .repair 🅛
 ⪩ .atmall
 ⪩ .bal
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
 ⪩ .tabungan 🅛
 ⪩ .bankcek
 ⪩ .banknabung
 ⪩ .banktarik
 ⪩ .bonus
 ⪩ .bansos
 ⪩ .gajian
 ⪩ .maling
 ⪩ .rob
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
 ⪩ .beli
 ⪩ .bisnis
 ⪩ .bulanan
 ⪩ .claimbisnis
 ⪩ .mingguan
 ⪩ .pinjam
 ⪩ .tahunan
 ⪩ .transfer

\\\`🌤️ 乂 𝐠 𝐚 𝐦 𝐞 - 𝐦 𝐞 𝐧 𝐮 乂\\\`
 ⪩ .arrowbreakout
 ⪩ .breakout
 ⪩ .brick
 ⪩ .brick-breaker
 ⪩ .brickbreaker
 ⪩ .catur
 ⪩ .chess
 ⪩ .chessultimate
 ⪩ .dino
 ⪩ .fchess
 ⪩ .flappy
 ⪩ .flappybird
 ⪩ .gamemenu
 ⪩ .jump
 ⪩ .magic8ball
 ⪩ .memorygame
 ⪩ .mini-chess
 ⪩ .murdermystery
 ⪩ .plane
 ⪩ .platformer
 ⪩ .pong
 ⪩ .racing
 ⪩ .runner
 ⪩ .shooter
 ⪩ .shooting
 ⪩ .snake
 ⪩ .spacegame
 ⪩ .spacerush
 ⪩ .tetris
 ⪩ .tetromino
 ⪩ .tebakanml
 ⪩ .tebakgame
 ⪩ .tebaklogo
 ⪩ .tebaksurah
 ⪩ .blackjack
 ⪩ .bet
 ⪩ .casino
 ⪩ .slot
 ⪩ .lotre open 🅛
 ⪩ .poker3 start
 ⪩ .hilo start
 ⪩ .high
 ⪩ .low
 ⪩ .cancel
 ⪩ .rr join
 ⪩ .sabung
 ⪩ .bomb start pilih 🅛
 ⪩ .heist
 ⪩ .begal
 ⪩ .tebakkata 🅛
 ⪩ .tebakan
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
 ⪩ .nyerah
 ⪩ .2048
 ⪩ .akinator
 ⪩ .angrybirds
 ⪩ .balap
 ⪩ .blockblast
 ⪩ .bonanza
 ⪩ .bunga
 ⪩ .buylimit
 ⪩ .cf
 ⪩ .chess-youhu
 ⪩ .colorblock
 ⪩ .crash
 ⪩ .dep
 ⪩ .dino-youhu
 ⪩ .dinogame
 ⪩ .dinorun
 ⪩ .dungeon
 ⪩ .fisht
 ⪩ .fruitslot
 ⪩ .gachapet
 ⪩ .gd
 ⪩ .hm
 ⪩ .hourly
 ⪩ .kyubigame
 ⪩ .lottery
 ⪩ .mahjong
 ⪩ .matematika
 ⪩ .mbim-youhu
 ⪩ .mct
 ⪩ .memorymatch
 ⪩ .mm
 ⪩ .mortalkombat
 ⪩ .ms
 ⪩ .nixelgames
 ⪩ .pacman
 ⪩ .pacuankuda
 ⪩ .pencapaian
 ⪩ .plane-youhu
 ⪩ .rolet
 ⪩ .rps
 ⪩ .sambung4
 ⪩ .scratch
 ⪩ .skata
 ⪩ .slot2
 ⪩ .sonic
 ⪩ .sonik
 ⪩ .speedydash
 ⪩ .stickman
 ⪩ .suitpvp
 ⪩ .supermario
 ⪩ .survei
 ⪩ .sweeper
 ⪩ .taruhdadu
 ⪩ .teki
 ⪩ .tetri
 ⪩ .tic
 ⪩ .ttc-youhu
 ⪩ .who
 ⪩ .wolfkill
 ⪩ .wordle
 ⪩ .wwgc
 ⪩ .wwprotect
 ⪩ .wwsee
 ⪩ .wwsorcerer

\\\`🎮 乂 𝐫 𝐢 𝐜 𝐡 - 𝐠 𝐚 𝐦 𝐞 乂\\\`
 ⪩ .rich-ttt
 ⪩ .richbattlechess
 ⪩ .richbrickbreaker
 ⪩ .richbreakout
 ⪩ .richchess
 ⪩ .richchess2
 ⪩ .richdino
 ⪩ .richflappy
 ⪩ .richgame
 ⪩ .richgamepage 🅛
 ⪩ .richlangitbesi
 ⪩ .richmbim
 ⪩ .richmurder
 ⪩ .richneonabyss
 ⪩ .richplane
 ⪩ .richplatformer
 ⪩ .richpong
 ⪩ .richracing
 ⪩ .richsnake
 ⪩ .richslashninja
 ⪩ .richspaceshooter
 ⪩ .richtetris
 ⪩ .richttt

\\\`🌐 乂 𝐫 𝐢 𝐜 𝐡 - 𝐡 𝐭 𝐦 𝐥 乂\\\`
 ⪩ .rich 🅛
 ⪩ .richspotify 🅛
 ⪩ .richstatus 🅛
 ⪩ .ytrich 🅛
 ⪩ .tourl2rich 🅛

\\\`🎭 乂 𝐟 𝐮 𝐧 & 𝐬 𝐞 𝐚 𝐫 𝐜 𝐡 乂\\\`
 ⪩ .cekfemboy
 ⪩ .cekhobby
 ⪩ .detective
 ⪩ .fakebangjago
 ⪩ .fakedev
 ⪩ .fakegc
 ⪩ .fakektp
 ⪩ .faketh
 ⪩ .fakewafat
 ⪩ .gaycheck
 ⪩ .kontol
 ⪩ .lesbiancheck
 ⪩ .lesbicheck
 ⪩ .murder
 ⪩ .mystery
 ⪩ .roasting
 ⪩ .cogan
 ⪩ .cecan
 ⪩ .lazada
 ⪩ .waifu
 ⪩ .yt
 ⪩ .cekkhodam
 ⪩ .cekgila
 ⪩ .cekwaras
 ⪩ .jodoh
 ⪩ .math 🅛
 ⪩ .fact
 ⪩ .pick
 ⪩ .soulmate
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
 ⪩ .suit
 ⪩ .tictactoe
 ⪩ .truth
 ⪩ .couple
 ⪩ .accept
 ⪩ .affirmation
 ⪩ .akankah
 ⪩ .alasan
 ⪩ .aura
 ⪩ .bagaimana
 ⪩ .bahlil
 ⪩ .berapa
 ⪩ .bisa
 ⪩ .breakup
 ⪩ .bucincheck
 ⪩ .cek
 ⪩ .cekalim
 ⪩ .cekbaik 🅛
 ⪩ .cekbego
 ⪩ .cekberat 🅛
 ⪩ .cekbucin 🅛
 ⪩ .cekcupu 🅛
 ⪩ .cekdosa
 ⪩ .cekgabut 🅛
 ⪩ .cekgamer 🅛
 ⪩ .cekharam
 ⪩ .cekhobi
 ⪩ .cekhoki 🅛
 ⪩ .cekimut 🅛
 ⪩ .cekintrovert 🅛
 ⪩ .cekjahat 🅛
 ⪩ .cekjomblo 🅛
 ⪩ .cekkarma 🅛
 ⪩ .cekkece 🅛
 ⪩ .cekkodam
 ⪩ .ceklapar 🅛
 ⪩ .cekmalas 🅛
 ⪩ .cekmesum 🅛
 ⪩ .cekmusuh
 ⪩ .cekngantuk 🅛
 ⪩ .cekotaku 🅛
 ⪩ .cekoverpower 🅛
 ⪩ .cekpacar
 ⪩ .cekpaha
 ⪩ .cekpelit 🅛
 ⪩ .cekpentil
 ⪩ .cekprocastinator 🅛
 ⪩ .cekprofil
 ⪩ .cekpsikopat 🅛
 ⪩ .ceksabar 🅛
 ⪩ .ceksadboy
 ⪩ .ceksange
 ⪩ .ceksetan
 ⪩ .ceksetia 🅛
 ⪩ .ceksexy 🅛
 ⪩ .ceksial 🅛
 ⪩ .ceksocmed 🅛
 ⪩ .cekstalker
 ⪩ .cekstres
 ⪩ .cektinggi 🅛
 ⪩ .cektolol
 ⪩ .cektsundere 🅛
 ⪩ .cektt
 ⪩ .cekwatak
 ⪩ .cekyandere 🅛
 ⪩ .cepatketik
 ⪩ .coba
 ⪩ .cocok
 ⪩ .compliment
 ⪩ .confess
 ⪩ .dadjoke
 ⪩ .delcap
 ⪩ .dimana
 ⪩ .ejek
 ⪩ .emojify
 ⪩ .fakecallwa
 ⪩ .fakegcmock
 ⪩ .fakelobby
 ⪩ .fakepilih
 ⪩ .fakestoryig
 ⪩ .fakethread
 ⪩ .fortune
 ⪩ .fuckmylife
 ⪩ .gambarlucu
 ⪩ .gombal
 ⪩ .guesshilo
 ⪩ .hangman
 ⪩ .haruskah
 ⪩ .hitungbenda
 ⪩ .howgay
 ⪩ .jawabtrivia
 ⪩ .jokes
 ⪩ .jujur
 ⪩ .kapal
 ⪩ .kapan
 ⪩ .kartutarot
 ⪩ .kataharian
 ⪩ .kepribadian
 ⪩ .khodam
 ⪩ .kodam
 ⪩ .koin
 ⪩ .konspirasi
 ⪩ .luckynumber
 ⪩ .mastermind
 ⪩ .mengapa
 ⪩ .mimpi
 ⪩ .mimpi2
 ⪩ .namagen
 ⪩ .nembak
 ⪩ .nilai
 ⪩ .nim
 ⪩ .pacarcheck
 ⪩ .pantex
 ⪩ .pilihmakan
 ⪩ .puisiku
 ⪩ .puji
 ⪩ .puqi
 ⪩ .ramalan
 ⪩ .randomemoji
 ⪩ .ratemyday
 ⪩ .reject
 ⪩ .renungan
 ⪩ .rizz
 ⪩ .roll
 ⪩ .roulette
 ⪩ .sad
 ⪩ .secretadmirer
 ⪩ .semangat
 ⪩ .senja
 ⪩ .setiacheck
 ⪩ .sialcheck
 ⪩ .soulmatch
 ⪩ .sudoku
 ⪩ .sulap
 ⪩ .tantangan
 ⪩ .tantanganharian
 ⪩ .thisorthat
 ⪩ .topik
 ⪩ .truthordare
 ⪩ .umurhewan
 ⪩ .uwu
 ⪩ .watakcheck
 ⪩ .wordofday
 ⪩ .wordscramble
 ⪩ .wyr

\\\`🎨 乂 𝐢 𝐦 𝐚 𝐠 𝐞 & 𝐛 𝐨 𝐭 乂\\\`
 ⪩ .autosticker 🅛
 ⪩ .carboncodeimage 🅛
 ⪩ .cosplay 🅛
 ⪩ .cosplaysagiri 🅛
 ⪩ .emojigif 🅛
 ⪩ .emojimix 🅛
 ⪩ .gamewallpaper 🅛
 ⪩ .getstickerpack 🅛
 ⪩ .gif 🅛
 ⪩ .hitamin 🅛
 ⪩ .imgur 🅛
 ⪩ .removewm 🅛
 ⪩ .stickerwm 🅛
 ⪩ .textonimage 🅛
 ⪩ .blur 🅛
 ⪩ .hdr 🅛
 ⪩ .hdv 🅛
 ⪩ .hdvideo 🅛
 ⪩ .removebg2 🅛
 ⪩ .resize 🅛
 ⪩ .wanted 🅛
 ⪩ .akiyama 🅛
 ⪩ .animemenu 🅛
 ⪩ .asuna 🅛
 ⪩ .ayuzawa 🅛
 ⪩ .boruto 🅛
 ⪩ .chiho 🅛
 ⪩ .chitoge 🅛
 ⪩ .deidara 🅛
 ⪩ .doraemon 🅛
 ⪩ .elaina 🅛
 ⪩ .emilia 🅛
 ⪩ .erza 🅛
 ⪩ .hestia 🅛
 ⪩ .hinata 🅛
 ⪩ .husbu 🅛
 ⪩ .inori 🅛
 ⪩ .itachi 🅛
 ⪩ .itori 🅛
 ⪩ .justina 🅛
 ⪩ .kagura 🅛
 ⪩ .kakasih 🅛
 ⪩ .kaori 🅛
 ⪩ .kotori 🅛
 ⪩ .madara 🅛
 ⪩ .megumin 🅛
 ⪩ .mikasa 🅛
 ⪩ .mikey 🅛
 ⪩ .miku 🅛
 ⪩ .minato 🅛
 ⪩ .naruto 🅛
 ⪩ .neko2 🅛
 ⪩ .nekonime 🅛
 ⪩ .nezuko 🅛
 ⪩ .onepiece 🅛
 ⪩ .randomnime 🅛
 ⪩ .randomnime2 🅛
 ⪩ .rize 🅛
 ⪩ .sagiri 🅛
 ⪩ .sakura 🅛
 ⪩ .sasuke 🅛
 ⪩ .shina 🅛
 ⪩ .shinka 🅛
 ⪩ .shinomiya 🅛
 ⪩ .shizuka 🅛
 ⪩ .shota 🅛
 ⪩ .tsunade 🅛
 ⪩ .yotsuba 🅛
 ⪩ .yuki 🅛
 ⪩ .yulibocil 🅛
 ⪩ .yumeko 🅛
 ⪩ .quoteimg
 ⪩ .balogo
 ⪩ .animefind 🅛
 ⪩ .totalfitur
 ⪩ .addsewa
 ⪩ .listsewa
 ⪩ .ban
 ⪩ .unban
 ⪩ .donasi 🅛
 ⪩ .animecari 🅛
 ⪩ .animeextra 🅛
 ⪩ .animeplus 🅛
 ⪩ .autostickergc 🅛
 ⪩ .bacamanga 🅛
 ⪩ .bahlilbrat 🅛
 ⪩ .bratfoto 🅛
 ⪩ .bratgambar 🅛
 ⪩ .bratgambar2 🅛
 ⪩ .bratimg2 🅛
 ⪩ .bratvideo 🅛
 ⪩ .cosplayloli 🅛
 ⪩ .nekopoi 🅛
 ⪩ .novel 🅛
 ⪩ .stiker 🅛
 ⪩ .tgstiker 🅛
 ⪩ .xeryuubrat 🅛

\\\`🛡️ 乂 𝐚 𝐧 𝐭 𝐢 & 𝐬 𝐞 𝐜 𝐮 𝐫 𝐢 𝐭 𝐲 乂\\\`
 ⪩ .antidelete
 ⪩ .botadmin
 ⪩ .antilinkall
 ⪩ .antilinkch
 ⪩ .antilinkig
 ⪩ .antilinktele
 ⪩ .antiwame
 ⪩ .antitagsw
 ⪩ .antispam
 ⪩ .antikudeta
 ⪩ .antipromosi
 ⪩ .antivirtex
 ⪩ .antinsfw
 ⪩ .antibot
 ⪩ .antidel
 ⪩ .antitagstatus
 ⪩ .delblacklist
 ⪩ .diag
 ⪩ .hapusblacklist

\\\`👥 乂 𝐦 𝐞 𝐦 𝐛 𝐞 𝐫 & 𝐚 𝐝 𝐦 𝐢 𝐧 乂\\\`
 ⪩ .admins
 ⪩ .pinchat
 ⪩ .unpinchat
 ⪩ .setppgc
 ⪩ .cekjawa
 ⪩ .cekcantik
 ⪩ .cekganteng
 ⪩ .leave
 ⪩ .cekid 🅛
 ⪩ .idgrup
 ⪩ .beban
 ⪩ .member
 ⪩ .totalchat
 ⪩ .oldestmember
 ⪩ .joinhistory
 ⪩ .lefthistory
 ⪩ .promote
 ⪩ .demote
 ⪩ .add
 ⪩ .delete
 ⪩ .pinpesan
 ⪩ .unpin

\\\`🔒 乂 𝐠 𝐫 𝐨 𝐮 𝐩 - 𝐜 𝐨 𝐧 𝐭 𝐫 𝐨 𝐥 乂\\\`
 ⪩ .antilink
 ⪩ .antilink2
 ⪩ .antilinkmenu
 ⪩ .creategc
 ⪩ .groupinfo
 ⪩ .groupstats
 ⪩ .kick
 ⪩ .kickallmem
 ⪩ .kickinactive
 ⪩ .linkgroup
 ⪩ .listgroup
 ⪩ .onlygc
 ⪩ .resetrules
 ⪩ .revoke
 ⪩ .setdesc
 ⪩ .setname
 ⪩ .setrules
 ⪩ .tagadmin
 ⪩ .open
 ⪩ .close
 ⪩ .closetime
 ⪩ .opentime
 ⪩ .goodmorning
 ⪩ .goodnight
 ⪩ .autoadzan 🅛
 ⪩ .welcome
 ⪩ .setwelcome
 ⪩ .goodbye
 ⪩ .setgoodbye
 ⪩ .setleft
 ⪩ .delsetleft
 ⪩ .mute
 ⪩ .warn
 ⪩ .resetwarn
 ⪩ .inactive
 ⪩ .afk
 ⪩ .unlockgc
 ⪩ .lockgc
 ⪩ .unblacklist
 ⪩ .blacklist
 ⪩ .acc
 ⪩ .addantilink
 ⪩ .addfilter
 ⪩ .addgroupai
 ⪩ .addrespon
 ⪩ .addtoxic
 ⪩ .alall
 ⪩ .antibadword
 ⪩ .anticulik
 ⪩ .anticustom
 ⪩ .antidocument
 ⪩ .antifake
 ⪩ .antiflood
 ⪩ .antijudol
 ⪩ .antilinkgc
 ⪩ .antimedia
 ⪩ .antiphishing
 ⪩ .antiremove
 ⪩ .antisticker
 ⪩ .antiswgc
 ⪩ .antitag
 ⪩ .antitakeover
 ⪩ .antiunadmin
 ⪩ .aturan
 ⪩ .autoai
 ⪩ .autoanya
 ⪩ .autoforward
 ⪩ .autogc
 ⪩ .automedia
 ⪩ .autoreply
 ⪩ .autostiker
 ⪩ .bday
 ⪩ .bisukan
 ⪩ .botmute
 ⪩ .bukajam
 ⪩ .bye
 ⪩ .cekabsen
 ⪩ .cekinaktif
 ⪩ .cekmember
 ⪩ .cekonline
 ⪩ .ceksider
 ⪩ .cekwarn
 ⪩ .checksewa
 ⪩ .closegc
 ⪩ .customgoodbye
 ⪩ .customwelcome
 ⪩ .delantilink
 ⪩ .delgoodbye
 ⪩ .delprofilegc
 ⪩ .delstickercmd
 ⪩ .deltoxic
 ⪩ .delwarn
 ⪩ .delwelcome
 ⪩ .dmsg
 ⪩ .ephemeral
 ⪩ .everyone
 ⪩ .getlinkgc
 ⪩ .getrules
 ⪩ .ginfo
 ⪩ .greet
 ⪩ .groupammenu
 ⪩ .groupammode
 ⪩ .groupid
 ⪩ .grupstatistic
 ⪩ .hapusabsen
 ⪩ .hidetag2
 ⪩ .infogc
 ⪩ .infogrup
 ⪩ .intro
 ⪩ .iuran
 ⪩ .jadwalbuka
 ⪩ .jadwalgroup
 ⪩ .jodohgrup
 ⪩ .joinreq
 ⪩ .kocok
 ⪩ .level
 ⪩ .linkgc
 ⪩ .listantilink
 ⪩ .listgrup
 ⪩ .listreq
 ⪩ .listtoxic
 ⪩ .mulaiabsen
 ⪩ .mutegc
 ⪩ .mutemember
 ⪩ .note
 ⪩ .notifclosegroup
 ⪩ .notifdemote
 ⪩ .notifgantitag
 ⪩ .notifopengroup
 ⪩ .notifpromote
 ⪩ .notifsholat
 ⪩ .notulen
 ⪩ .opengc
 ⪩ .openvo
 ⪩ .papan
 ⪩ .pasif
 ⪩ .pengumuman
 ⪩ .peringatan
 ⪩ .pesansementara
 ⪩ .piket
 ⪩ .pinmsg
 ⪩ .presensi
 ⪩ .publicthisgc
 ⪩ .resetintro
 ⪩ .resetlinkgc
 ⪩ .resetrulesgrup
 ⪩ .ringkasgrup
 ⪩ .rulesgrup
 ⪩ .selfthisgc
 ⪩ .setaturan
 ⪩ .setdescription
 ⪩ .setdeskgc
 ⪩ .setdeskripsi
 ⪩ .setfotogc
 ⪩ .setintro
 ⪩ .setrulesgrup
 ⪩ .setslowmode
 ⪩ .setsubject
 ⪩ .setultah
 ⪩ .siapa
 ⪩ .sider
 ⪩ .silent
 ⪩ .tagall2
 ⪩ .tam
 ⪩ .tim
 ⪩ .topchat
 ⪩ .toppesan
 ⪩ .tutup
 ⪩ .ultah
 ⪩ .unbisukan
 ⪩ .undi
 ⪩ .unmutegc
 ⪩ .unmutemember
 ⪩ .unwarn
 ⪩ .up
 ⪩ .wc

\\\`📢 乂 𝐭 𝐚 𝐠 & 𝐥 𝐢 𝐬 𝐭 乂\\\`
 ⪩ .hidetag
 ⪩ .tagall
 ⪩ .list
 ⪩ .addlist
 ⪩ .dellist

\\\`⚔️ 乂 𝐚 𝐜 𝐭 𝐢 𝐨 𝐧 & 𝐟 𝐮 𝐧 乂\\\`
 ⪩ .kudeta
 ⪩ .roastmem
 ⪩ .warcall
 ⪩ .setprefix

\\\`🛒 乂 𝐬 𝐭 𝐨 𝐫 𝐞 乂\\\`

 ⪩ .addid
 ⪩ .addprem
 ⪩ .addpremium
 ⪩ .belijadibot
 ⪩ .buyonlu
 ⪩ .cancelorder
 ⪩ .checkout
 ⪩ .convertpulsa
 ⪩ .convertriwayat
 ⪩ .cp
 ⪩ .cpamount
 ⪩ .cpbukti
 ⪩ .cpcancel
 ⪩ .cpcancelproof
 ⪩ .cpcreate
 ⪩ .cpoperator
 ⪩ .cppage
 ⪩ .cppayout
 ⪩ .cppayoutpage
 ⪩ .cpproof
 ⪩ .cpstatus
 ⪩ .delid
 ⪩ .delredeem
 ⪩ .jadibot
 ⪩ .jadibotmenu
 ⪩ .jadibotrepair
 ⪩ .jadibotv2 *<nomor>* (owner)
 ⪩ .jadibotstore
 ⪩ .jasher
 ⪩ .jasherbuy
 ⪩ .jasherdone
 ⪩ .jasherkirim
 ⪩ .jasherproses
 ⪩ .jasherstatus
 ⪩ .lisproduk
 ⪩ .orderqris
 ⪩ .orders
 ⪩ .ordersewa
 ⪩ .orderstore
 ⪩ .pay
 ⪩ .playstore
 ⪩ .produk
 ⪩ .ratepulsa
 ⪩ .redeemlist
 ⪩ .setredeem
 ⪩ .store
 ⪩ .storepage
 ⪩ .listproduk
 ⪩ .proses
 ⪩ .done
 ⪩ .adminlist
 ⪩ .bataldeposit
 ⪩ .batalorder
 ⪩ .batalpurchaseqris
 ⪩ .cekdeposit
 ⪩ .cekorder
 ⪩ .ceksewa
 ⪩ .cpbatal
 ⪩ .cprefresh
 ⪩ .cpwayat
 ⪩ .depositcancel
 ⪩ .depositqr
 ⪩ .nokoslist
 ⪩ .nokosservice
 ⪩ .ordercancel
 ⪩ .orderqr
 ⪩ .payment
 ⪩ .purchaseqriscancel
 ⪩ .qris
 ⪩ .redeemset
 ⪩ .storeorders
 ⪩ .tambahmasa

\\\`乂✨ 𝐬 𝐩 𝐞 𝐜 𝐢 𝐚 𝐥 乂\\\`
 ⪩ .ammenu 🅟
 ⪩ .ammode 🅟
 ⪩ .amprem-send 🅟
 ⪩ .amprem-verif 🅟
 ⪩ .amprem2 🅟
 ⪩ .ampverify 🅟

\\\`📢 乂 𝐜 𝐡 𝐚 𝐧 𝐧 𝐞 𝐥 - 𝐣 𝐩 𝐦 乂\\\`
 ⪩ .addidch
 ⪩ .delidch
 ⪩ .jpmch 🅛
 ⪩ .jpm 🅛
 ⪩ .jpm2 🅛
 ⪩ .jpm3 🅛

\\\`📣 乂 𝐛 𝐫 𝐨 𝐚 𝐝 𝐜 𝐚 𝐬 𝐭 - 𝐠 𝐫 𝐮 𝐩 乂\\\`
 ⪩ .bc
 ⪩ .bcimage
 ⪩ .bcvideo
 ⪩ .bcblacklist 🅛
 ⪩ .bcstatus 🅛
 ⪩ .broadcastblacklisttoggle 🅛
 ⪩ .broadcaststop
 ⪩ .blacklistadzan 🅛
 ⪩ .broadcast 🅛
 ⪩ .hapusstatusgrup 🅛
 ⪩ .hapusswgc 🅛
 ⪩ .hapusswgrup 🅛
 ⪩ .stopbc 🅛
 ⪩ .togglebroadcastblacklist 🅛

\\\`👥 乂 𝐤 𝐨 𝐧 𝐭 𝐚 𝐤 乂\\\`
 ⪩ .pushkontak2
 ⪩ .respushkontak
 ⪩ .savekontak 🅛
 ⪩ .pushkontak

\\\`🎮 乂 𝐭 𝐨 𝐩 - 𝐮 𝐩 - 𝐠 𝐚 𝐦 𝐞 乂\\\`
 ⪩ .topupbuy
 ⪩ .topupdiag
 ⪩ .topuppay
 ⪩ .topupprices
 ⪩ .topup
 ⪩ .ff
 ⪩ .ml
 ⪩ .roblox
 ⪩ .harga
 ⪩ .topupstatus

\\\`💳 乂 𝐝 𝐞 𝐩 𝐨 𝐬 𝐢 𝐭 - 𝐪 𝐫 𝐢 𝐬 乂\\\`
 ⪩ .canceldeposit
 ⪩ .cancelpurchaseqris
 ⪩ .depositqris
 ⪩ .purchaseqrisstatus
 ⪩ .deposit
 ⪩ .depositstatus

\\\`📱 乂 𝐧 𝐨 𝐤 𝐨 𝐬 - 𝐨 𝐭 𝐩 乂\\\`
 ⪩ .nokosavailable
 ⪩ .nokosbalance
 ⪩ .nokoscountries
 ⪩ .nokosdiag
 ⪩ .nokoshistory
 ⪩ .nokosmenu
 ⪩ .nokospaybalance
 ⪩ .nokospayqris
 ⪩ .nokosresend
 ⪩ .nokos
 ⪩ .nokosorder
 ⪩ .nokosprice
 ⪩ .nokosservices
 ⪩ .nokosstatus
 ⪩ .nokoscancel

\\\`🛒 乂 𝐬 𝐞 𝐰 𝐚 - 𝐛 𝐨 𝐭 乂\\\`
 ⪩ .aktifsewa
 ⪩ .delsewa
 ⪩ .mulaisewa
 ⪩ .perpanjangsewa
 ⪩ .sewa
 ⪩ .sewabot
 ⪩ .sewastatus
 ⪩ .sewastore
 ⪩ .belistore
 ⪩ .orderstatus

\\\`🌐 乂 𝐰 𝐞 𝐛 𝐬 𝐢 𝐭 𝐞 - 𝐩 𝐫 𝐨 𝐣 𝐞 𝐜 𝐭 乂\\\`
 ⪩ .resolver 🅛
 ⪩ .safelink 🅛
 ⪩ .safelinku 🅛
 ⪩ .unshorten 🅛
 ⪩ .gethtml 🅛
 ⪩ .enchtml 🅛
 ⪩ .deployweb
 ⪩ .listweb 🅛
 ⪩ .delweb 🅛
 ⪩ .historyweb 🅛
 ⪩ .infoweb 🅛
 ⪩ .cekweb 🅛

\\\`🛠️ 乂 𝐟 𝐢 𝐥 𝐞 & 𝐜 𝐨 𝐝 𝐞 乂\\\`
 ⪩ .deobfuscate
 ⪩ .skipcode
 ⪩ .skiplink
 ⪩ .addcase2 🅛
 ⪩ .addcase 🅛
 ⪩ .delcase 🅛
 ⪩ .getcode 🅛
 ⪩ .tobase64 🅛

\\\`🎵 乂 𝐚 𝐮 𝐝 𝐢 𝐨 & 𝐦 𝐞 𝐝 𝐢 𝐚 乂\\\`
 ⪩ .videotourl 🅛
 ⪩ .webp2mp4 🅛
 ⪩ .mp4toaudio 🅛
 ⪩ .audiotourl 🅛

\\\`🔎 乂 𝐬 𝐞 𝐚 𝐫 𝐜 𝐡 & 𝐢 𝐧 𝐟 𝐨 乂\\\`
 ⪩ .cekgempa 🅛
 ⪩ .cekjarak 🅛
 ⪩ .cekrute 🅛
 ⪩ .jarak 🅛
 ⪩ .maps 🅛
 ⪩ .pinfoto 🅛
 ⪩ .rute 🅛
 ⪩ .swdl 🅛
 ⪩ .getpp
 ⪩ .number-info 🅛
 ⪩ .search-username 🅛
 ⪩ .cekdevice 🅛
 ⪩ .nik-information 🅛
 ⪩ .arahrezeki 🅛
 ⪩ .caritempat 🅛
 ⪩ .carivt 🅛
 ⪩ .cekharga 🅛
 ⪩ .ceksaham 🅛
 ⪩ .cekstatus 🅛
 ⪩ .cnbcindonesia 🅛
 ⪩ .cnnindonesia 🅛
 ⪩ .kompasindonesia 🅛
 ⪩ .sahamindo 🅛
 ⪩ .searchno 🅛
 ⪩ .sindonewsindonesia 🅛
 ⪩ .wetonjawa 🅛

\\\`🖥️ 乂 𝐩 𝐚 𝐧 𝐞 𝐥 乂\\\`
 ⪩ .Lispanel

 ⪩ .cpanel
 ⪩ .cadmin
 ⪩ .cadmin-v2
 ⪩ .5gb1 🅛
 ⪩ .6gb1 🅛
 ⪩ .7gb1 🅛
 ⪩ .8gb1 🅛
 ⪩ .9gb1 🅛
 ⪩ .10gb1 🅛
 ⪩ .unli1 🅛
 ⪩ .1gb-v2 🅟
 ⪩ .2gb-v2 🅟
 ⪩ .3gb-v2 🅟
 ⪩ .4gb-v2 🅟
 ⪩ .5gb-v2 🅟
 ⪩ .6gb-v2 🅟
 ⪩ .7gb-v2 🅟
 ⪩ .8gb-v2 🅟
 ⪩ .9gb-v2 🅟
 ⪩ .10gb-v2 🅟
 ⪩ .unli-v2 🅟
 ⪩ .listpanel 🅟
 ⪩ .delpanel 🅟
 ⪩ .listpanel-v2
 ⪩ .delpanel-v2 🅟
 ⪩ .listadmin
 ⪩ .deladmin
 ⪩ .listadmin-v2
 ⪩ .deladmin-v2
 ⪩ .listserver 🅟
 ⪩ .paneldone
 ⪩ .panelmenu
 ⪩ .panelstore
 ⪩ .orderpanel
 ⪩ .cadmin2 🅛
 ⪩ .createadmin2 🅛
 ⪩ .panelmanage 🅛
 ⪩ .panelsell 🅛
 \\\`💻 乂 𝐯 𝐩 𝐬 𝐦 𝐞 𝐧 𝐮 乂\\\`
 ⪩ .r16c4
 ⪩ .r8c4
 ⪩ .r4c2
 ⪩ .r2c2
 ⪩ .r2c1
 ⪩ .r1c1
 ⪩ .cvps 🅛

\\\`💻 乂 𝐜 𝐚 𝐬 𝐞 & 𝐝 𝐞 𝐯 𝐞 𝐥 𝐨 𝐩 𝐞 𝐫 乂\\\`
 ⪩ .Getcase 🅛
 ⪩ .Panduan
 ⪩ .totalgc

\\\`⚙️ 乂 𝐛 𝐨 𝐭 - 𝐦 𝐨 𝐝 𝐞 乂\\\`
 ⪩ .botmode
 ⪩ .resetprefix
 ⪩ .uptime
 ⪩ .Public
 ⪩ .Self
 ⪩ .anticall
 ⪩ .autoread 🅛
 ⪩ .autotyping 🅛
 ⪩ .readsw 🅛
 ⪩ .autobio 🅛
 ⪩ .autopromosi 🅛
 ⪩ .owneroffmode
 ⪩ .maintenance

\\\`👑 乂 𝐨 𝐰 𝐧 𝐞 𝐫 & 𝐬 𝐞 𝐥 𝐥 𝐞 𝐫 乂\\\`
 ⪩ .Addowner
 ⪩ .DelOwner
 ⪩ .Listowner
 ⪩ .Addseller
 ⪩ .Delseller
 ⪩ .Listseller
 ⪩ .10gb
 ⪩ .addenergiall
 ⪩ .addfitur
 ⪩ .addkoin
 ⪩ .addmoney
 ⪩ .addown
 ⪩ .addp
 ⪩ .addpartner
 ⪩ .addpremall
 ⪩ .addsaldo
 ⪩ .akses
 ⪩ .aktifaudiomenu
 ⪩ .antiviewonce
 ⪩ .apikey
 ⪩ .autojoingc
 ⪩ .autoreactsw
 ⪩ .autoreadsw
 ⪩ .autosambut
 ⪩ .autosholat
 ⪩ .backup
 ⪩ .backupsc
 ⪩ .banchat
 ⪩ .banlist
 ⪩ .bcpc
 ⪩ .bcpcjeda
 ⪩ .block
 ⪩ .botafk
 ⪩ .cekidgrup
 ⪩ .channelstatus
 ⪩ .claimowner
 ⪩ .clearead
 ⪩ .clearsessions
 ⪩ .cmdvn
 ⪩ .colongpp
 ⪩ .crm
 ⪩ .custompayment
 ⪩ .delexp
 ⪩ .delfitur
 ⪩ .delkoin
 ⪩ .dellevel
 ⪩ .delown
 ⪩ .delpremall
 ⪩ .delpremuser
 ⪩ .deobf
 ⪩ .dev
 ⪩ .dfp
 ⪩ .disableplugin
 ⪩ .enableplugin
 ⪩ .encjs
 ⪩ .errfitur
 ⪩ .fakemsg
 ⪩ .ganti-asset
 ⪩ .ganti-namabot
 ⪩ .ganti-namadev
 ⪩ .ganti-namaowner
 ⪩ .ganti-pp-kosong.jpg
 ⪩ .ganti-xeryuu-modules-demote.jpg
 ⪩ .ganti-xeryuu-modules-games.jpg
 ⪩ .ganti-xeryuu-modules-goodbye.jpg
 ⪩ .ganti-xeryuu-modules-levelup.jpg
 ⪩ .ganti-xeryuu-modules-promote.jpg
 ⪩ .ganti-xeryuu-modules-rpg.jpg
 ⪩ .ganti-xeryuu-modules-rules.jpg
 ⪩ .ganti-xeryuu-modules-store.jpg
 ⪩ .ganti-xeryuu-modules-v8.jpg
 ⪩ .ganti-xeryuu-modules-welcome.jpg
 ⪩ .ganti-xeryuu-modules-winner.jpg
 ⪩ .ganti-xeryuu-modules.jpg
 ⪩ .ganti-xeryuu-modules.mp3
 ⪩ .ganti-xeryuu-modules.mp4
 ⪩ .ganti-xeryuu-modules2.jpg
 ⪩ .ganti-xeryuu-modules3.jpg
 ⪩ .getfitur
 ⪩ .goodbyeall
 ⪩ .gp
 ⪩ .grouplist
 ⪩ .hapusdata
 ⪩ .http
 ⪩ .inspect
 ⪩ .isbot
 ⪩ .kurangenergi
 ⪩ .label
 ⪩ .listban
 ⪩ .listbanned
 ⪩ .listgc
 ⪩ .onlyadmin
 ⪩ .onlygroup
 ⪩ .onlypc
 ⪩ .onlythisgrup
 ⪩ .ourin-large
 ⪩ .owneraccess
 ⪩ .pendaftar
 ⪩ .premhari
 ⪩ .ptvch
 ⪩ .public2
 ⪩ .publicmode
 ⪩ .redem
 ⪩ .redemset
 ⪩ .reloadfitur
 ⪩ .renewsewa
 ⪩ .report
 ⪩ .resetautoai
 ⪩ .resetbotrules
 ⪩ .resetdb
 ⪩ .resetlimitdefault
 ⪩ .run
 ⪩ .runcrm
 ⪩ .savedb
 ⪩ .savescrape
 ⪩ .self2
 ⪩ .selfmode
 ⪩ .setaudioallmenu
 ⪩ .setgoodbyetype
 ⪩ .setlimitdefault
 ⪩ .setmode
 ⪩ .setownertype
 ⪩ .setpp
 ⪩ .setredem
 ⪩ .setreply
 ⪩ .setstatus
 ⪩ .setthumbnail
 ⪩ .setting
 ⪩ .setwelcometype
 ⪩ .sewaadd
 ⪩ .sewadel
 ⪩ .sewalist
 ⪩ .sfp
 ⪩ .shell
 ⪩ .shield
 ⪩ .similarity
 ⪩ .simulasi
 ⪩ .sistemdaftar
 ⪩ .sistemenergi
 ⪩ .srt
 ⪩ .stopbcpc
 ⪩ .svkontak
 ⪩ .swgcall
 ⪩ .swgcv2
 ⪩ .swgcv2all
 ⪩ .swgroup
 ⪩ .tambahenergi
 ⪩ .tambahexp
 ⪩ .tambahl
 ⪩ .tambahlevel
 ⪩ .templateplugin
 ⪩ .terminal
 ⪩ .uimode
 ⪩ .uploadch
 ⪩ .welcomeall
 ⪩ .ytcookies
 ⪩ .ytdebug
 ⪩ .ytdlp

\\\`🔧 乂 𝐬 𝐲 𝐬 𝐭 𝐞 𝐦 乂\\\`
 ⪩ .daftarfitur
 ⪩ .carifitur
 ⪩ .botstatus
 ⪩ .info
 ⪩ .update
 ⪩ .xeryuu
 ⪩ .allmenu2
 ⪩ .allmenugif
 ⪩ .funmenu
 ⪩ .kategorimenu
 ⪩ .makermenu
 ⪩ .menu
 ⪩ .menucategories2
 ⪩ .menucategories3
 ⪩ .menukategori
 ⪩ .installtemabilling 🅛
 ⪩ .installtemaenigma 🅛
 ⪩ .installtemanebula 🅛
 ⪩ .installtemastelar 🅛
 ⪩ .uninstallthema 🅛
 ⪩ .analisisscript 🅛
 ⪩ .eval
 ⪩ .exec
 ⪩ .installdepend
 ⪩ .Restart
 ⪩ .Ping
 ⪩ .Clearchat 🅛
 ⪩ .saham 🅛
 ⪩ .cekerror 🅛
 ⪩ .rst

\\\`🧠 乂 𝐭 𝐞 𝐛 𝐚 𝐤 & 𝐪 𝐮 𝐢 𝐬 乂\\\`
 ⪩ .tebak
 ⪩ .tebakibukota
 ⪩ .tebakhitung
 ⪩ .tebakperibahasa
 ⪩ .petunjuk
 ⪩ .skortebak
 ⪩ .cyber
 ⪩ .f100
 ⪩ .pilihsatu
 ⪩ .programming
 ⪩ .quiz
 ⪩ .quizhard
 ⪩ .richquiz
 ⪩ .schooltrack
 ⪩ .technology
 ⪩ .xquiz
 ⪩ .tebakemoji
 ⪩ .cepattepat

\\\`🎲 乂 𝐦 𝐢 𝐧 𝐢 - 𝐠 𝐚 𝐦 𝐞 乂\\\`
 ⪩ .tebakangka 🅛
 ⪩ .dadu
 ⪩ .highlow
 ⪩ .memory
 ⪩ .speedtype
 ⪩ .mathbattle 🅛
 ⪩ .connect4

\\\`🎰 乂 𝐣 𝐮 𝐝 𝐢 乂\\\`
 ⪩ .judi 🅛
 ⪩ .judipvp @user 🅛
 ⪩ .terimajudi
 ⪩ .tolakjudi 🅛
 ⪩ .judistats 🅛

\\\`🏆 乂 𝐬 𝐭 𝐚 𝐭 𝐢 𝐬 𝐭 𝐢 𝐤 乂\\\`
 ⪩ .gamestats
 ⪩ .rank
 ⪩ .gamerank
 ⪩ .gamehelp

\\\`💰 乂 𝐞 𝐜 𝐨 𝐧 𝐨 𝐦 𝐲 乂\\\`
 ⪩ .me 🅛
 ⪩ .profile 🅛
 ⪩ .saldo
 ⪩ .withdraw
 ⪩ .daily
 ⪩ .work
 ⪩ .crime

\\\`🛒 乂 𝐬 𝐡 𝐨 𝐩 & 𝐢 𝐧 𝐯 𝐞 𝐧 𝐭 𝐨 𝐫 𝐲 乂\\\`
 ⪩ .buy
 ⪩ .sell
 ⪩ .use

\\\`🌾 乂 𝐟 𝐚 𝐫 𝐦 & 𝐛 𝐮 𝐬 𝐢 𝐧 𝐞 𝐬 𝐬 乂\\\`
 ⪩ .farm
 ⪩ .tanam
 ⪩ .panen

\\\`🎯 乂 𝐦 𝐢 𝐬 𝐬 𝐢 𝐨 𝐧 & 𝐚 𝐝 𝐯 𝐞 𝐧 𝐭 𝐮 𝐫 𝐞 乂\\\`
 ⪩ .misi 🅛
 ⪩ .achievement
 ⪩ .adventure

\\\`🚀 乂 𝐬 𝐩 𝐞 𝐜 𝐢 𝐚 𝐥 乂\\\`
 ⪩ .wikwik 🅛
 ⪩ .ewe-paksa 🅛
 ⪩ .open-bo 🅛

\\\`乂 𝐫 𝐩 𝐠 - 𝐦 𝐞 𝐧 𝐮 乂\\\`
 ⪩ .buybusiness
 ⪩ .claimmission
 ⪩ .fishing
 ⪩ .harvest
 ⪩ .kebun
 ⪩ .race
 ⪩ .rpgmenu
 ⪩ .skillcek

 ⪩ .bekerja
 ⪩ .bunuh
 ⪩ .feed 🅛
 ⪩ .ojek
 ⪩ .pasar
 ⪩ .petualang
 ⪩ .ach
 ⪩ .achiev
 ⪩ .achievements
 ⪩ .bayarhutang
 ⪩ .belibisnis
 ⪩ .claimmisi
 ⪩ .clancreate
 ⪩ .clanraid
 ⪩ .cook
 ⪩ .craft
 ⪩ .expedisi
 ⪩ .fish
 ⪩ .gelar
 ⪩ .gm
 ⪩ .hunt
 ⪩ .inv
 ⪩ .jelajah
 ⪩ .jual
 ⪩ .mancing
 ⪩ .memancing
 ⪩ .menebang
 ⪩ .merampok
 ⪩ .mine
 ⪩ .ngojek
 ⪩ .party
 ⪩ .pasarbudak
 ⪩ .quest
 ⪩ .rampok
 ⪩ .rest
 ⪩ .rpgslot
 ⪩ .skills
 ⪩ .skillselect
 ⪩ .summon
 ⪩ .town

\\\`🔮 乂 𝐫 𝐚 𝐦 𝐚 𝐥 𝐚 𝐧 乂\\\`
 ⪩ .artinama
 ⪩ .artimimpi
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
 ⪩ .harinaas 🅛
 ⪩ .tafsirmimpi 🅛
 ⪩ .arahrejeki 🅛
 ⪩ .rejeki 🅛
 ⪩ .tarot
 ⪩ .fengshui 🅛
 ⪩ .haribaik
 ⪩ .harisangar 🅛
 ⪩ .harisial 🅛
 ⪩ .nagahari 🅛
 ⪩ .weton 🅛
 ⪩ .karakter 🅛
 ⪩ .masabubur 🅛
 ⪩ .zodiak 🅛
 ⪩ .shio 🅛

\\\`🎨 乂 𝐛 𝐚 𝐬 𝐢 𝐜 - 𝐞 𝐝 𝐢 𝐭 𝐢 𝐧 𝐠 乂\\\`
 ⪩ .putihkan 🅛
 ⪩ .hitamkan 🅛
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
 ⪩ .todpr 🅛
 ⪩ .toghibli 🅛
 ⪩ .tojepang 🅛
 ⪩ .tolego 🅛
 ⪩ .tomaya 🅛
 ⪩ .toreal 🅛

\\\`✨ 乂 𝐞 𝐟 𝐟 𝐞 𝐜 𝐭 乂\\\`
 ⪩ .tosdmtinggi 🅛
 ⪩ .tosatan 🅛
 ⪩ .tosad 🅛
 ⪩ .efek
 ⪩ .kapsul
 ⪩ .langit
 ⪩ .mesinwaktu
 ⪩ .mustahil
 ⪩ .nada
 ⪩ .sembunyi
 ⪩ .seni
 ⪩ .telepati
 ⪩ .tiru

\\\`🔎 乂 𝐬 𝐨 𝐜 𝐢 𝐚 𝐥 - 𝐬 𝐭 𝐚 𝐥 𝐤 乂\\\`
 ⪩ .cekidgame 🅛
 ⪩ .cekidml 🅛
 ⪩ .cekidff 🅛
 ⪩ .cekplatnomor 🅛
 ⪩ .robloxplayer 🅛
 ⪩ .searchnumber 🅛
 ⪩ .spek 🅛
 ⪩ .stalkdiscord 🅛
 ⪩ .stalkjkt 🅛
 ⪩ .npmstalk 🅛
 ⪩ .stalkff 🅛
 ⪩ .stalkgenshin 🅛
 ⪩ .stalkgithub 🅛
 ⪩ .stalkinstagram 🅛
 ⪩ .stalkmenu 🅛
 ⪩ .stalkpinterest 🅛
 ⪩ .stalkroblox 🅛
 ⪩ .stalktggroup 🅛
 ⪩ .stalktgch 🅛
 ⪩ .stalktguser 🅛
 ⪩ .stalkttrepost 🅛
 ⪩ .stalktiktok 🅛
 ⪩ .stalktwitter 🅛
 ⪩ .stalkwach 🅛
 ⪩ .stalkyoutube 🅛
 ⪩ .stalktele 🅛
 ⪩ .stalkml 🅛
 ⪩ .cekml 🅛
 ⪩ .cekplat 🅛
 ⪩ .discordstalk 🅛
 ⪩ .ffstalk 🅛
 ⪩ .genshinstalk 🅛
 ⪩ .ghstalk 🅛
 ⪩ .githubstalk 🅛
 ⪩ .instagramstalk 🅛
 ⪩ .jkt48stalk 🅛
 ⪩ .jktstalk 🅛
 ⪩ .mlstalk 🅛
 ⪩ .npms 🅛
 ⪩ .pinstalk 🅛
 ⪩ .robloxstalk 🅛
 ⪩ .spekhp 🅛
 ⪩ .spesifikasi 🅛
 ⪩ .stalkgi 🅛
 ⪩ .stalkig 🅛
 ⪩ .stalknpm 🅛
 ⪩ .stalktt 🅛
 ⪩ .stalkyt 🅛
 ⪩ .telestalk 🅛
 ⪩ .ttrepost 🅛
 ⪩ .ttstalk 🅛
 ⪩ .twitterstalk 🅛
 ⪩ .wanumber 🅛
 ⪩ .xstalk 🅛
 ⪩ .ytstalk 🅛

\\\`📰 乂 𝐧 𝐞 𝐰 𝐬 乂\\\`
 ⪩ .beritamenu 🅛
 ⪩ .antara 🅛
 ⪩ .cnbc 🅛
 ⪩ .cnn 🅛
 ⪩ .kompas 🅛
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
 ⪩ .pegangtext 🅛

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
 ⪩ *Ibadah/Islamic:* .adzanblacklist
 ⪩ .adzanblacklisttoggle 🅛
 ⪩ .assalamu 🅛
 ⪩ .assalamualaikum 🅛
 ⪩ .autoazan 🅛
 ⪩ .autoshola 🅛
 ⪩ .bolaid 🅛
 ⪩ .bolaint 🅛
 ⪩ .skorbola 🅛
 ⪩ .doa 🅛
 ⪩ .islamic 🅛
 ⪩ .islamicmenu 🅛
 ⪩ .ngaji 🅛
 ⪩ .pakustad 🅛
 ⪩ .sholat 🅛
 ⪩ .niatsholat 🅛
 ⪩ .surah 🅛
 ⪩ .ayatkursi 🅛
 ⪩ .berdoa
 ⪩ .filteradzan
 ⪩ .harinaga
 ⪩ .mengaji
 ⪩ .pakustad2
 ⪩ .toggleadzanblacklist

\\\`📖 乂 𝐚 𝐥 - 𝐪 𝐮 𝐫 𝐚 𝐧 乂\\\`
 ⪩ .quran 🅛
 ⪩ .asmaulhusna 🅛
 ⪩ .gislam 🅛

\\\`☪️ 乂 𝐢 𝐬 𝐥 𝐚 𝐦 𝐢 𝐜 - 𝐜 𝐨 𝐧 𝐭 𝐞 𝐧 𝐭 乂\\\`
 ⪩ .kataislam 🅛
 ⪩ .pantunislam 🅛

\\\`💭 乂 𝐪 𝐮 𝐨 𝐭 𝐞 𝐬 乂\\\`
 ⪩ .dare
 ⪩ .fakta
 ⪩ .merdekaindonesia
 ⪩ .quotesmenu
 ⪩ .shortquote
 ⪩ .trivia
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
 ⪩ .merdeka

\\\`🎵 乂 𝐚 𝐮 𝐝 𝐢 𝐨 - 𝐞 𝐟 𝐟 𝐞 𝐜 𝐭 乂\\\`
 ⪩ .bass 🅛
 ⪩ .blown 🅛
 ⪩ .deep 🅛
 ⪩ .fast 🅛
 ⪩ .fat
 ⪩ .nightcore 🅛
 ⪩ .reverse 🅛
 ⪩ .robot 🅛
 ⪩ .slow 🅛
 ⪩ .smooth 🅛
 ⪩ .tupai 🅛

\\\`🎲 乂 𝐫 𝐚 𝐧 𝐝 𝐨 𝐦 乂\\\`
 ⪩ .jennie
 ⪩ .jiso
 ⪩ .lisa
 ⪩ .wantedganteng
 ⪩ .apakah
 ⪩ .bisakah
 ⪩ .kapankah
 ⪩ .bagaimanakah
 ⪩ .kerangajaib
 ⪩ .coinflip
 ⪩ .8ball
 ⪩ .pujian
 ⪩ .roast
 ⪩ .pilih
 ⪩ .wouldyourather
 ⪩ .ramalkeberuntungan
 ⪩ .ceksifat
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
 ⪩ .wallpaper
 ⪩ .wikimedia
 ⪩ .anj
 ⪩ .anjg
 ⪩ .anjj

\\\`💘 乂 𝐫 𝐞 𝐥 𝐚 𝐭 𝐢 𝐨 𝐧 𝐬 𝐡 𝐢 𝐩 乂\\\`
 ⪩ .cocokpasangan
 ⪩ .couplepp
 ⪩ .ramalanjodoh
 ⪩ .ramalanjodohbali
 ⪩ .cekgay
 ⪩ .ceklesbi
 ⪩ .cekjodoh
 ⪩ .jadian
 ⪩ .terima
 ⪩ .tolak
 ⪩ .putus
 ⪩ .cekpasangan
 ⪩ .jadianpernikahan
 ⪩ .kecocokannama
 ⪩ .kecocokanpasangan
 ⪩ .ramalancinta
 ⪩ .ramaljodoh
 ⪩ .ramaljodohbali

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
 ⪩ .asu
 ⪩ .bodoh
 ⪩ .gay
 ⪩ .lesby
 ⪩ .bajingan
 ⪩ .anjing
 ⪩ .ngentot
 ⪩ .monyet
 ⪩ .mastah
 ⪩ .newbie
 ⪩ .bangsat
 ⪩ .bangke
 ⪩ .sange
 ⪩ .dakjal
 ⪩ .horny
 ⪩ .wibu
 ⪩ .puki
 ⪩ .peak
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
 ⪩ .ngl 🅛
 ⪩ .togura 🅛
 ⪩ .fakeml
 ⪩ .fakeff
 ⪩ .fakedana
 ⪩ .buatnama 🅛
 ⪩ .capcutam 🅛
 ⪩ .carbon 🅛
 ⪩ .foto 🅛
 ⪩ .iphonequote 🅛
 ⪩ .jadianime 🅛
 ⪩ .jadifigure 🅛
 ⪩ .kartunama 🅛
 ⪩ .logo 🅛
 ⪩ .studioedit 🅛
 ⪩ .ucapan 🅛
 ⪩ .wp 🅛

\\\`🌏 乂 𝐝 𝐮 𝐧 𝐢 𝐚 乂\\\`
 ⪩ .berita 🅛
 ⪩ .gempa 🅛
 ⪩ .harini 🅛
 ⪩ .hitung 🅛
 ⪩ .kripto 🅛
 ⪩ .kurs 🅛
 ⪩ .scrapekit 🅛
 ⪩ .tanggal 🅛

\\\`🌐 乂 𝐥 𝐢 𝐯 𝐞 - 𝐦 𝐞 𝐧 𝐮 乂\\\`
 ⪩ .breakoutlive 🅛
 ⪩ .calclive 🅛
 ⪩ .catatanlive 🅛
 ⪩ .destroylive 🅛
 ⪩ .dinolive 🅛
 ⪩ .dmp3 🅛
 ⪩ .flappylive 🅛
 ⪩ .gamelive
 ⪩ .games
 ⪩ .generatorlive 🅛
 ⪩ .geodashlive 🅛
 ⪩ .igstalk 🅛
 ⪩ .konverterlive 🅛
 ⪩ .livemenu 🅛
 ⪩ .memorylive 🅛
 ⪩ .mineslive 🅛
 ⪩ .paintlive 🅛
 ⪩ .pianolive 🅛
 ⪩ .pinlive 🅛
 ⪩ .pomolive 🅛
 ⪩ .rodalive 🅛
 ⪩ .tetrislive
 ⪩ .typinglive 🅛
 ⪩ .wordlelive
 ⪩ .xeryuumusik 🅛
 ⪩ .ytlive 🅛

\\\`🧩 乂 𝐦 𝐚 𝐤 𝐞 𝐫 乂\\\`
 ⪩ .animequotes2 🅛
 ⪩ .beritamaker 🅛
 ⪩ .bgapi 🅛
 ⪩ .canvashelp 🅛
 ⪩ .fakecal 🅛
 ⪩ .fakech 🅛
 ⪩ .fakedan 🅛
 ⪩ .fakefreefirduo 🅛
 ⪩ .fakeiphonechat 🅛
 ⪩ .fakeovo 🅛
 ⪩ .faketele 🅛
 ⪩ .faketweet 🅛
 ⪩ .fakevc 🅛
 ⪩ .fflobby 🅛
 ⪩ .fgopay 🅛
 ⪩ .igqc 🅛
 ⪩ .iqcv2 🅛
 ⪩ .jarvis 🅛
 ⪩ .meledak 🅛
 ⪩ .memedrake 🅛
 ⪩ .pakustadz 🅛
 ⪩ .quote 🅛
 ⪩ .quotenokia 🅛
 ⪩ .sertifikattolol 🅛
 ⪩ .story 🅛
 ⪩ .tg2 🅛
 ⪩ .tofunk 🅛
 ⪩ .wacall 🅛
 ⪩ .wq 🅛
 ⪩ .ytcomment 🅛

\\\`📢 乂 𝐜 𝐡 𝐚 𝐧 𝐧 𝐞 𝐥 - 𝐬 𝐚 𝐥 𝐮 𝐫 𝐚 𝐧 乂\\\`
 ⪩ .chcreate 🅛
 ⪩ .chinfo 🅛
 ⪩ .followch 🅛
 ⪩ .idsaluran 🅛
 ⪩ .setch 🅛
 ⪩ .stalkch 🅛
 ⪩ .swch 🅛
 ⪩ .swsaluran 🅛

\\\`🔓 乂 𝐛 𝐲 𝐩 𝐚 𝐬 𝐬 乂\\\`
 ⪩ .bypass 🅛
 ⪩ .bypass2 🅛
 ⪩ .sfl 🅛
 ⪩ .sub4unlock 🅛

 \\\`乂 𝐡 𝐨 𝐰 - 𝐭 𝐨 - 𝐮 𝐬 𝐞 乂\\\`
 〔 KATEGORI FITUR BARU 〕
 ⪩ AI
 ⪩ Ajaib
 ⪩ Anime
 ⪩ Dunia
 ⪩ Ekstra
 ⪩ Fun
 ⪩ Grup
 ⪩ Kreasi
 ⪩ Live
 ⪩ SpotifyLive
 ⪩ RPG Live
 ⪩ ToolsLive
 ⪩ Utama
 ⪩ NPC
 ⪩ Owner
 ⪩ Panel
 ⪩ Praktis
 ⪩ RPG
 ⪩ Saluran
 ⪩ Stiker
 ⪩ Sistem
 ⪩ Tools & OSINT
 ⪩ Downloader
 ⪩ .xeryuufeatures
 ⪩ .allmenu
 ⪩ .xeryuupanel 🅛
 ⪩ .bugmenu 🅛
 ⪩ .request 🅛
 ⪩ .buysc
 ⪩ .owner
 ⪩ .developer
\`
},

nativeFlowMessage: {
  messageParamsJson: '{}',
  buttons: [
    {
      name: 'single_select',
      buttonParamsJson: JSON.stringify({
        title: 'Select Menu',
        sections: allMenuSections
      })
    },
    {
      name: 'cta_url',
      buttonParamsJson: JSON.stringify({
        display_text: '⌞愛⌝ Contact Developer 👤',
        url: 'https://whatsapp.com/channel/0029VbCk3rBGpLHUU4DYtT1e'
      })
    },
  ]
}
}
}
}
}, { quoted: lol })
await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
await sendLocalMenuAudio(qtoko);

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:allmenu",
  commands: ["allmenu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
