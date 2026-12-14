const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "apkalightmotionloginlink",
    alias: [],
    category: "download",
    description: "Otomatis mengambil magic link login Alight Motion terbaru dari akunlama.com untuk login 1-klik di aplikasi HP ",
    usage: ".apkalightmotionloginlink <email>",
    example: ".apkalightmotionloginlink contoh",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "GET",
    path: "/api/v1/apk/alightmotion/login-link",
    defaultKey: "email",
    title: "Alight Motion - Auto Get Login Link",
    usage: ".apkalightmotionloginlink <email>",
    example: ".apkalightmotionloginlink contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
