const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aitopixar",
    alias: [],
    category: "ai",
    description: "Mengubah foto menjadi karakter animasi 3D bergaya film Disney/Pixar yang ekspresif.",
    usage: ".aitopixar <url>",
    example: ".aitopixar https://example.com",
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
    path: "/api/v1/ai/topixar",
    defaultKey: "url",
    title: "AI Animasi 3D Pixar (topixar)",
    usage: ".aitopixar <url>",
    example: ".aitopixar https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
