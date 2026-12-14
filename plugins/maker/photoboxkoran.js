const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "photoboxkoran",
    alias: [],
    category: "maker",
    description: "Endpoint Photobox - Koran (/api/photobox/koran).",
    usage: ".photoboxkoran <mode> [raw=...]",
    example: ".photoboxkoran contoh",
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
    path: "/api/photobox/koran",
    defaultKey: "mode",
    title: "Photobox - Koran",
    usage: ".photoboxkoran <mode> [raw=...]",
    example: ".photoboxkoran contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
