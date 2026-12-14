const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "mlbb",
    alias: [],
    category: "game",
    description: "Database Mobile Legends: Bang Bang real-time yang auto-update mengikuti pembaruan patch & item Moonton. Mencak",
    usage: ".mlbb <action> [item=... hero=...]",
    example: ".mlbb contoh",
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
    path: "/api/v1/mlbb",
    defaultKey: "action",
    title: "Mobile Legends Database (Auto-Update)",
    usage: ".mlbb <action> [item=... hero=...]",
    example: ".mlbb contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
