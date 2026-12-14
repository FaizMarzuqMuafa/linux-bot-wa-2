const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitobrewok",
    alias: [],
    category: "ai",
    description: "Menambahkan brewok, jenggot, dan kumis rapi maskulin secara natural pada wajah.",
    usage: ".aitobrewok <url>",
    example: ".aitobrewok https://example.com",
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
    path: "/api/v1/ai/tobrewok",
    defaultKey: "url",
    title: "AI Tambah Brewok & Jenggot (tobrewok)",
    usage: ".aitobrewok <url>",
    example: ".aitobrewok https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
