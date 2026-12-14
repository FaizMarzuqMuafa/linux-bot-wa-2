const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsrecweb",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Recweb (/api/v1/tools/recweb).",
    usage: ".toolsrecweb <url> [link=... device=... type=...]",
    example: ".toolsrecweb https://example.com",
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
    path: "/api/v1/tools/recweb",
    defaultKey: "url",
    title: "Tools - Recweb",
    usage: ".toolsrecweb <url> [link=... device=... type=...]",
    example: ".toolsrecweb https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
