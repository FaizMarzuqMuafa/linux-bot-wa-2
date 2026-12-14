const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "freefireweapons",
    alias: [],
    category: "game",
    description: "Daftar dan detail lengkap seluruh senjata Free Fire (FF) mencakup statistik damage (foot, body, head), tipe pe",
    usage: ".freefireweapons <weapon>",
    example: ".freefireweapons contoh",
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
    path: "/api/v1/freefire/weapons",
    defaultKey: "weapon",
    title: "Free Fire Weapons Database",
    usage: ".freefireweapons <weapon>",
    example: ".freefireweapons contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
