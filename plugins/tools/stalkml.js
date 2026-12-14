const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkml",
    alias: [],
    category: "tools",
    description: "Stalk profil lengkap akun Mobile Legends: Bang Bang langsung dari game server (nickname, avatar, rank, stars, ",
    usage: ".stalkml <id> [zoneId=...]",
    example: ".stalkml contoh",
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
    path: "/api/v1/stalkml",
    defaultKey: "id",
    title: "Mobile Legends Player Stalker",
    usage: ".stalkml <id> [zoneId=...]",
    example: ".stalkml contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
