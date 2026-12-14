const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalksnackvideo",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Snackvideo (/api/v1/stalk/snackvideo).",
    usage: ".stalksnackvideo <query> [username=... user=... name=...]",
    example: ".stalksnackvideo contoh",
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
    path: "/api/v1/stalk/snackvideo",
    defaultKey: "query",
    title: "Stalk - Snackvideo",
    usage: ".stalksnackvideo <query> [username=... user=... name=...]",
    example: ".stalksnackvideo contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
