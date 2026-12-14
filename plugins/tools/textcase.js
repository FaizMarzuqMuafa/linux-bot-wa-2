const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "textcase",
    alias: [],
    category: "tools",
    description: "Endpoint Text - Case (/api/v1/text/case).",
    usage: ".textcase <text> [type=...]",
    example: ".textcase contoh",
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
    path: "/api/v1/text/case",
    defaultKey: "text",
    title: "Text - Case",
    usage: ".textcase <text> [type=...]",
    example: ".textcase contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
