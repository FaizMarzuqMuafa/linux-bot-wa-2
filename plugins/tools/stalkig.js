const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkig",
    alias: [],
    category: "tools",
    description: "Stalking profil akun Instagram publik berdasarkan username. Menampilkan informasi nama lengkap, status verifie",
    usage: ".stalkig <username>",
    example: ".stalkig contoh",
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
    path: "/api/v1/stalkig",
    defaultKey: "username",
    title: "Instagram Profile Stalker",
    usage: ".stalkig <username>",
    example: ".stalkig contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
