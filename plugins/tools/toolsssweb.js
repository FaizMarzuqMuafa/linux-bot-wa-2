const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsssweb",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Ssweb (/api/v1/tools/ssweb).",
    usage: ".toolsssweb <url> [link=... device=... type=...]",
    example: ".toolsssweb https://example.com",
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
    path: "/api/v1/tools/ssweb",
    defaultKey: "url",
    title: "Tools - Ssweb",
    usage: ".toolsssweb <url> [link=... device=... type=...]",
    example: ".toolsssweb https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
