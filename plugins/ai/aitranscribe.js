const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitranscribe",
    alias: [],
    category: "ai",
    description: "Ubah Voice Note WhatsApp, rekaman audio, atau video menjadi teks transkrip akurat (support multi-bahasa & ring [VIP Silver]",
    usage: ".aitranscribe <url> [language=... summarize=...]",
    example: ".aitranscribe https://example.com",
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
    path: "/api/v1/ai/transcribe",
    defaultKey: "url",
    title: "AI Speech-to-Text (Transcribe Audio & VN)",
    usage: ".aitranscribe <url> [language=... summarize=...]",
    example: ".aitranscribe https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
