const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkx",
    alias: [],
    category: "tools",
    description: "Stalking profil akun X (Twitter) publik berdasarkan username. Menampilkan informasi nama lengkap, user ID, bio",
    usage: ".stalkx <username>",
    example: ".stalkx contoh",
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
    path: "/api/v1/stalkx",
    defaultKey: "username",
    title: "X (Twitter) Profile Stalker",
    usage: ".stalkx <username>",
    example: ".stalkx contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
