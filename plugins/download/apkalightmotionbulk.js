const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "apkalightmotionbulk",
    alias: [],
    category: "download",
    description: "Generate banyak akun Alight Motion Premium secara otomatis sekaligus menggunakan temp mail (pilihan akunlama.c [VIP Silver]",
    usage: ".apkalightmotionbulk <count> [provider=...]",
    example: ".apkalightmotionbulk contoh",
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
    path: "/api/v1/apk/alightmotion/bulk",
    defaultKey: "count",
    title: "Alight Motion - Bulk Akun Premium",
    usage: ".apkalightmotionbulk <count> [provider=...]",
    example: ".apkalightmotionbulk contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
