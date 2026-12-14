const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "apkalightmotionverifylink",
    alias: [],
    category: "download",
    description: "Melakukan verifikasi token Magic Link dari inbox email dan mengaktifkan status akun Alight Motion Premium.",
    usage: ".apkalightmotionverifylink <email> [magicLink=...]",
    example: ".apkalightmotionverifylink contoh",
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
    path: "/api/v1/apk/alightmotion/verify-link",
    defaultKey: "email",
    title: "Alight Motion - Verifikasi & Aktivasi Premium",
    usage: ".apkalightmotionverifylink <email> [magicLink=...]",
    example: ".apkalightmotionverifylink contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
