const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsemojimix",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Emojimix (/api/v1/tools/emojimix).",
    usage: ".toolsemojimix <emoji1> [e1=... emoji=... q=...]",
    example: ".toolsemojimix contoh",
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
    path: "/api/v1/tools/emojimix",
    defaultKey: "emoji1",
    title: "Tools - Emojimix",
    usage: ".toolsemojimix <emoji1> [e1=... emoji=... q=...]",
    example: ".toolsemojimix contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
