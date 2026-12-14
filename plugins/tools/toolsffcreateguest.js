const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsffcreateguest",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Ff Create Guest (/api/v1/tools/ff-create-guest). [VIP Silver]",
    usage: ".toolsffcreateguest <format> [uid=... password=... jumlah=...]",
    example: ".toolsffcreateguest contoh",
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
    path: "/api/v1/tools/ff-create-guest",
    defaultKey: "format",
    title: "Tools - Ff Create Guest",
    usage: ".toolsffcreateguest <format> [uid=... password=... jumlah=...]",
    example: ".toolsffcreateguest contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
