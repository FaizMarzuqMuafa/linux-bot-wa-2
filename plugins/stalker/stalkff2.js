const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkff2",
    alias: [],
    category: "stalker",
    description: "Stalking dan cek profil akun Free Fire secara lengkap berdasarkan UID akun sekaligus menghasilkan kartu profil",
    usage: ".stalkff2 <uid>",
    example: ".stalkff2 contoh",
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
    path: "/api/v1/stalk/ff",
    defaultKey: "uid",
    title: "Free Fire Profile Stalker",
    usage: ".stalkff2 <uid>",
    example: ".stalkff2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
