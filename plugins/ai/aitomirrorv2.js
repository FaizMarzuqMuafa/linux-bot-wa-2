const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitomirrorv2",
    alias: [],
    category: "ai",
    description: "Mengubah gaya foto wajah/orang menjadi cinematic mirror selfie v2 menggunakan neural image engine secara otoma",
    usage: ".aitomirrorv2 <url>",
    example: ".aitomirrorv2 https://example.com",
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
    path: "/api/v1/ai/tomirrorv2",
    defaultKey: "url",
    title: "AI Cinematic Mirror Selfie v2 (tomirrorv2)",
    usage: ".aitomirrorv2 <url>",
    example: ".aitomirrorv2 https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
