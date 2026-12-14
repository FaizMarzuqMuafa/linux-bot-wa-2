const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "tempmailinbox",
    alias: [],
    category: "tools",
    description: "Mengambil daftar seluruh surat / pesan email yang masuk ke kotak masuk email sementara beserta status terbaca,",
    usage: ".tempmailinbox <token>",
    example: ".tempmailinbox contoh",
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
    path: "/api/v1/tempmail/inbox",
    defaultKey: "token",
    title: "Cek Kotak Masuk (Temp Mail Inbox)",
    usage: ".tempmailinbox <token>",
    example: ".tempmailinbox contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
