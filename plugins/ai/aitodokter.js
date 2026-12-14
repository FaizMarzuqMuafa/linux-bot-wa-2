const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitodokter",
    alias: [],
    category: "ai",
    description: "Mengubah pakaian pada foto menjadi jas putih dokter lengkap dengan stetoskop.",
    usage: ".aitodokter <url>",
    example: ".aitodokter https://example.com",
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
    path: "/api/v1/ai/todokter",
    defaultKey: "url",
    title: "AI Jas Dokter Profesional (todokter)",
    usage: ".aitodokter <url>",
    example: ".aitodokter https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
