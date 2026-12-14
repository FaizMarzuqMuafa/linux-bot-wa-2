const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aigemini",
    alias: [],
    category: "ai",
    description: "Akses Google Gemini AI Multi-Modal secara fleksibel (Flash / Pro). Mendukung prompt teks, analisis gambar/file",
    usage: ".aigemini <prompt> [model=...]",
    example: ".aigemini contoh",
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
    path: "/api/v1/ai/gemini",
    defaultKey: "prompt",
    title: "Google Gemini AI Multi-Modal",
    usage: ".aigemini <prompt> [model=...]",
    example: ".aigemini contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
