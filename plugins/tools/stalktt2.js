const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalktt2",
    alias: [],
    category: "tools",
    description: "Stalking profil akun TikTok publik all-in-one ala Tik.ninja. Menampilkan profil lengkap, status akun (verified",
    usage: ".stalktt2 <username>",
    example: ".stalktt2 contoh",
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
    path: "/api/v1/stalktt",
    defaultKey: "username",
    title: "TikTok Profile Stalker",
    usage: ".stalktt2 <username>",
    example: ".stalktt2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
