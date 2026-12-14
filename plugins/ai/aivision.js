const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aivision",
    alias: [],
    category: "ai",
    description: "Analisa gambar secara mendalam menggunakan AI Vision (deskripsi visual, OCR baca teks, deteksi objek, analisa ",
    usage: ".aivision <url>",
    example: ".aivision https://example.com",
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
    path: "/api/v1/ai/vision",
    defaultKey: "url",
    title: "AI Vision & Image Analyzer",
    usage: ".aivision <url>",
    example: ".aivision https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
