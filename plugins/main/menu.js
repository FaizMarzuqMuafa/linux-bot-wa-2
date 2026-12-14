import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "menu":
{
  if (!global._menuCooldown) global._menuCooldown = new Map()
  const lastUsed = global._menuCooldown.get(m.chat) || 0
  if (Date.now() - lastUsed < 5000) {
    await conn.sendMessage(m.chat, {
      text: '⏳ Menu baru saja diminta. Tunggu beberapa detik lalu kirim *.menu* lagi.'
    }, { quoted: m }).catch(err => console.error('[MENU COOLDOWN NOTICE]', err?.message || err))
    break
  }
  global._menuCooldown.set(m.chat, Date.now())

  // Upload media ke WhatsApp tidak punya batas waktu bawaan. Tanpa batas ini satu upload yang macet
  // menahan seluruh antrean chat (bot terlihat mengetik tapi tidak membalas).
  const withMenuTimeout = (promise, ms, label) => Promise.race([
    promise,
    new Promise((unused, reject) => setTimeout(() => reject(new Error(label + ' timeout ' + Math.round(ms / 1000) + ' detik')), ms))
  ])

  try {
    await withMenuTimeout(conn.sendMessage(m.chat, {
      sticker: { url: projectPath('media', 'Xeryuu-MD V15 @xnalz.webp') }
    }, { quoted: m }), 15000, 'kirim stiker menu')
  } catch (stickerError) {
    console.error('[MENU STICKER ERROR]', stickerError?.message || stickerError)
  }

  try {
    const randomThumb = projectPath('media', 'xeryuu-hd.jpg')
    const media = await withMenuTimeout(prepareWAMessageMedia(
      { image: fs.readFileSync(randomThumb) },
      { upload: conn.waUploadToServer }
    ), 25000, 'upload gambar menu')
    const audios = [
      projectPath('media', 'menu.mp3'),
      projectPath('media', 'menu2.mp3'),
      projectPath('media', 'menu3.mp3'),
      projectPath('media', 'menu5.mp3')
    ]
    const randomAudio = audios[Math.floor(Math.random() * audios.length)]

    let menu = \`
    *\${greeting()}*, 👋 Hai \${pushname}!
Bot WhatsApp ini dibuat oleh *XnalzNotDev* untuk membantu tools, manajemen grup, dan berbagai fitur lainnya. Gunakan bot dengan bijak; tanggung jawab penggunaan ada pada pengguna.
Buka Select Menu untuk memilih navigasi atau kategori fitur. Daftar menampilkan command utama tanpa alias.

╔─═⪩ 『 \\\`Xeryuu-Md\\\` 』
> 彡 Name Bot » Xeryuu-Md V18 × Sendrich 🍁
> 彡 Developer » XnalzNotDev 🍃
> 彡 Version » 18.0 ✨
> 彡 Language » JavaScript 🌎
> 彡 RunTime » \${runtime(process.uptime())} 💫
> 彡 *Feature* » Multy&Bug 🌟
> 彡 *StatusScriptz*  » buyVip/buyer 🎋
╚─═─═─═─═─═─═⪩

╔─═⪩ 『 Website Panel Legal 』
┃store.roselynsound.my.id
╚─═─═─═─═─═─═⪩

┏━━━〔 SUPPORT SCRIPT 〕━━━
┃☇ Xnalz \\\`Developer\\\`
┃☇ Orang Tua \\\`My Support\\\`
┃☇ Vioo \\\`My Support\\\`
┃☇ Hakim \\\`Penyedia Game\\\`
┃☇ Feli \\\`Penyedia 2 Ide\\\`
┃☇ Jaduk \\\`Penyedia Game\\\`
┃☇ Putztizii \\\`Support\\\`
┃☇ Setto \\\`Penyedia Base\\\`
┃☇ Ikyy \\\`My Support\\\`
┗━━━━━━━━━━━━━━━━━━
\`

    const menuNavigationDefs = [
      ['📚 All Menu (Image)', 'allmenu', 'Lihat daftar fitur lengkap dengan gambar'],
      ['🦠 Bug Fitur', 'bugmenu', 'Bug menu and crash payload'],
      ['⬇️ Download Menu', 'downloadmenu', 'Fitur pengunduhan media'],
      ['🖥️ Create Panel', 'cpanel', 'Membuat panel server'],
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
      ['💳 Payment Info', 'qris', 'Informasi pembayaran'],
      ['🙏 Thanks To', 'tqto', 'Ucapan terima kasih'],
      ['📩 Info / Request', 'request', 'Kirim saran atau permintaan'],
      ['👤 About Developer', 'developer', 'Informasi developer']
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
    const menuSections = [
      {
        title: 'Navigasi Menu',
        rows: menuNavigationDefs.map(([title, command, description]) => ({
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
              text: \`\\\`ᴄʀᴇᴀᴛᴇᴅ ʙʏ 𝐗𝐧𝐚𝐥𝐳𝐍𝐨𝐭𝐃𝐞𝐯\\\`\`
            },

            nativeFlowMessage: {
              messageParamsJson: '{}',
              buttons: [
                {
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                    title: 'Pilih Menu',
                    sections: menuSections
                  })
                },
                {
                  name: 'cta_url',
                  buttonParamsJson: JSON.stringify({
                    display_text: '⌞愛⌝ Saluran Developer 👤',
                    url: 'https://whatsapp.com/channel/0029VbCk3rBGpLHUU4DYtT1e'
                  })
                }
              ]
            }

          }
        }
      }
    }, { quoted: lol })

    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })

    await new Promise(r => setTimeout(r, 800))
    const audioBuffer = fs.readFileSync(randomAudio)
    // Audio hanya pelengkap: tidak ditunggu supaya antrean chat langsung bebas setelah menu terkirim.
    safeSend(conn, m.chat, {
      audio: audioBuffer,
      mimetype: 'audio/mpeg',
      ptt: false,
      fileName: \`vn-\${Date.now()}-\${Math.floor(Math.random() * 9999)}.mp3\`,
      contextInfo: {
        forwardingScore: 999999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterName: "$ cd ./root/¡χηαℓz¿ 彡",
          newsletterJid: "120363426041078526@newsletter",
          serverMessageId: 1
        }
      }
    }, { quoted: qtoko }).catch(audioError => console.error('[MENU AUDIO]', audioError?.message || audioError))

  } catch (err) {
    // Gagal: buka cooldown supaya user bisa langsung mengetik .menu lagi.
    global._menuCooldown?.delete(m.chat)
    console.error('[menu] Error:', err?.message || err)
    await conn.sendMessage(m.chat, { text: "⚠️ Menu gagal dimuat, coba lagi beberapa detik ya." }, { quoted: qtoko }).catch(() => {})
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:menu",
  commands: ["menu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
