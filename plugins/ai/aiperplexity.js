const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiperplexity",
    alias: [],
    category: "ai",
    description: "Mesin jawab berbasis riset web real-time lengkap dengan sitasi bernomor [1], daftar sumber URL, dan pertanyaan [VIP Silver]",
    usage: ".aiperplexity <q>",
    example: ".aiperplexity contoh",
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
    path: "/api/v1/ai/perplexity",
    defaultKey: "q",
    title: "Perplexity Search AI (Citations + Follow-up)",
    usage: ".aiperplexity <q>",
    example: ".aiperplexity contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
