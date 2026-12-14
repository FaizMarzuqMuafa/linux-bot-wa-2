const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "apkalightmotionsendlink",
    alias: [],
    category: "download",
    description: "Mengirimkan email login Magic Link resmi dari Alight Creative untuk verifikasi & aktivasi akun Alight Motion P",
    usage: ".apkalightmotionsendlink <email>",
    example: ".apkalightmotionsendlink contoh",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/apk/alightmotion/send-link",
    defaultKey: "email",
    title: "Alight Motion - Kirim Magic Link",
    usage: ".apkalightmotionsendlink <email>",
    example: ".apkalightmotionsendlink contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
