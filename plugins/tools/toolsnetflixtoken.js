const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsnetflixtoken",
    alias: [],
    category: "tools",
    description: "Generate 1-klik sign-in token (nftoken) dan auto-login link (PC, Android, Smart TV) untuk Netflix. Mendukung c",
    usage: ".toolsnetflixtoken <cookie>",
    example: ".toolsnetflixtoken contoh",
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
    path: "/api/v1/tools/netflix-token",
    defaultKey: "cookie",
    title: "Netflix Token Generator",
    usage: ".toolsnetflixtoken <cookie>",
    example: ".toolsnetflixtoken contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
