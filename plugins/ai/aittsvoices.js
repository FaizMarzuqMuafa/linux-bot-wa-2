const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aittsvoices",
    alias: [],
    category: "ai",
    description: "Mengambil daftar lengkap 320+ karakter suara yang tersedia untuk Text to Speech. Dilengkapi filter kode bahasa",
    usage: ".aittsvoices <lang> [gender=... q=...]",
    example: ".aittsvoices contoh",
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
    path: "/api/v1/ai/tts/voices",
    defaultKey: "lang",
    title: "AI Text to Speech - Voice List",
    usage: ".aittsvoices <lang> [gender=... q=...]",
    example: ".aittsvoices contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
