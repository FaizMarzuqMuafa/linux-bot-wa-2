const hsAsset = require('../../src/lib/assets')
const axios = require("axios");
const FormData = require('form-data')

const pluginConfig = {
  name: "fakeml",
  alias: ["mlbbfake", "mlcard", "mlfake"],
  category: "canvas",
  description: "Membuat fake ML profile card",
  usage: ".fakeml <nama> (reply/kirim foto)",
  example: ".fakeml Misaki",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

async function uploadToPone(buffer) {
    const form = new FormData()
    form.append('files[]', buffer, { filename: 'pfp.jpg', contentType: 'image/jpeg' })
    const res = await axios.post('https://pone.rs/upload.php', form, {
        headers: {
            ...form.getHeaders(),
            'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36',
            origin: 'https://pone.rs',
            referer: 'https://pone.rs/'
        },
        timeout: 60000
    })
    const url = res.data?.files?.[0]?.url?.replaceAll('\\/', '/')
    if (!res.data?.success || !url) throw new Error('Upload Pone gagal')
    return url
}

let fontRegistered = false;

console.log('INI COMMAND')

async function handler(m, { sock }) {
  const name = m.text?.trim();

  if (!name) {
    return m.reply(
      `🎮 *ꜰᴀᴋᴇ ᴍʟ ᴘʀᴏꜰɪʟᴇ*\n\n` +
        `> Masukkan nama untuk profile\n\n` +
        `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
        `> 1. Kirim foto + caption \`${m.prefix}fakeml <nama>\`\n` +
        `> 2. Reply foto dengan \`${m.prefix}fakeml <nama>\``,
    );
  }

  let buffer = null;

  if (
    m.quoted &&
    (m.quoted.type === "imageMessage" || m.quoted.mtype === "imageMessage")
  ) {
    try {
      buffer = await m.quoted.download();
    } catch (e) {
      return m.reply(`❌ Gagal download gambar: ${e.message}`);
    }
  } else if (m.isMedia && m.type === "imageMessage") {
    try {
      buffer = await m.download();
    } catch (e) {
      return m.reply(`❌ Gagal download gambar: ${e.message}`);
    }
  } else {
    try {
      let te = await sock.profilePictureUrl(m.sender, "image")
      buffer = Buffer.from((await axios.get(te, { responseType: "arraybuffer" })).data)
    } catch (error) {
      buffer = (await hsAsset.buffer('images/pp-kosong'))
    }
  }

  if (!buffer) {
    return m.reply(`❌ Kirim/reply gambar untuk dijadikan avatar!`);
  }

  m.react("🕕");

    try {
    const avatarUrl = await uploadToPone(buffer)

    const url = `https://api.nexray.web.id/maker/fakelobyml?avatar=${encodeURIComponent(avatarUrl)}&nickname=${encodeURIComponent(name)}`
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 30000,
        validateStatus: () => true
    })
    const buf = Buffer.from(res.data)
    const type = String(res.headers['content-type'] || '')

    if (!type.startsWith('image/')) {
        throw new Error(`API ${res.status}: ${buf.toString().slice(0, 150)}`)
    }

    await sock.sendMedia(m.chat, buf, null, m, { type: 'image' })
    m.react('✅')
  } catch (error) {
    console.error(error)
    m.react('❌')
    m.reply(`❌ *ERROR*\n\n> ${error.message}`)
  }
 }

module.exports = {
  config: pluginConfig,
  handler,
};