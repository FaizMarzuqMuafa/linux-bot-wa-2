const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkgenshin",
    alias: [],
    category: "stalker",
    description: "Cek profil lengkap akun Genshin Impact berdasarkan UID (Nickname, Adventure Rank, World Level, Achievements, S [VIP Silver]",
    usage: ".stalkgenshin <uid>",
    example: ".stalkgenshin contoh",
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
    path: "/api/v1/stalk/genshin",
    defaultKey: "uid",
    title: "Genshin Impact UID Stalker",
    usage: ".stalkgenshin <uid>",
    example: ".stalkgenshin contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
