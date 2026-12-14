const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aidocqa",
    alias: [],
    category: "ai",
    description: "Analisis isi halaman web atau dokumen PDF dari URL dan jawab pertanyaan spesifik atau ringkas isinya. [VIP Silver]",
    usage: ".aidocqa <url>",
    example: ".aidocqa https://example.com",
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
    path: "/api/v1/ai/doc-qa",
    defaultKey: "url",
    title: "AI Document / Webpage / PDF Q&A",
    usage: ".aidocqa <url>",
    example: ".aidocqa https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
