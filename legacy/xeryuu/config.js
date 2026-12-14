const botName = process.env.XERYUU_LEGACY_BOT_NAME || 'Xeryuu-MD'
const ownerName = process.env.XERYUU_LEGACY_OWNER_NAME || 'XnalzNotDev'
const prefix = process.env.XERYUU_PREFIX || '.'
const mess = {
  error: { fitur: 'Terjadi kesalahan saat menjalankan fitur.' },
  only: {
    group: 'Fitur ini hanya bisa dipakai di grup.',
    owner: 'Fitur ini khusus owner bot.',
    admin: 'Fitur ini khusus admin grup.',
    badmin: 'Jadikan bot sebagai admin grup terlebih dahulu.'
  }
}
const ownerNumbers = String(process.env.XERYUU_LEGACY_OWNER_NUMBERS || '').split(',').map(x => x.replace(/\D/g, '')).filter(Boolean)
module.exports = {
  botName,
  ownerName,
  ownerNumber: ownerNumbers[0] || '',
  ownerNumbers,
  owner: ownerNumbers,
  prefix,
  sessionDir: '',
  stickerPack: botName,
  stickerAuthor: ownerName,
  menuMedia: '',
  menuAudio: '',
  footer: '',
  richMode: false,
  richHints: false,
  newsletter: { jid: '', name: '' },
  downloader: {},
  antilink: { maxWarn: 3 },
  warnLimit: 3,
  ai: {},
  weather: { name: 'Jakarta, Indonesia', lat: -6.2088, lon: 106.8456 },
  links: { wa: '', tg: '', ig: '', channel: '', group: '' },
  mess
}
