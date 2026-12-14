const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkfb",
    alias: [],
    category: "tools",
    description: "Stalking profil akun atau halaman publik Facebook. Menampilkan nama, bio, jumlah followers, total likes / talk",
    usage: ".stalkfb <username>",
    example: ".stalkfb contoh",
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
    path: "/api/v1/stalkfb",
    defaultKey: "username",
    title: "Facebook Profile / Page Stalker",
    usage: ".stalkfb <username>",
    example: ".stalkfb contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
