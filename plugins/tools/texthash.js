const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "texthash",
    alias: [],
    category: "tools",
    description: "Hitung hash kriptografi dari teks menggunakan algoritma MD5, SHA-1, SHA-256, atau SHA-512.",
    usage: ".texthash <text>",
    example: ".texthash contoh",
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
    path: "/api/v1/text/hash",
    defaultKey: "text",
    title: "Cryptographic Hash Generator",
    usage: ".texthash <text>",
    example: ".texthash contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
