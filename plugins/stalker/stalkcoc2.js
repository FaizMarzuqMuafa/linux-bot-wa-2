const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkcoc2",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Coc (/api/v1/stalk/coc).",
    usage: ".stalkcoc2 <tag> [username=... user=... q=...]",
    example: ".stalkcoc2 contoh",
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
    path: "/api/v1/stalk/coc",
    defaultKey: "tag",
    title: "Stalk - Coc",
    usage: ".stalkcoc2 <tag> [username=... user=... q=...]",
    example: ".stalkcoc2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
