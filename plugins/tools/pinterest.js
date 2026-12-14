const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "pinterest",
    alias: [],
    category: "tools",
    description: "Endpoint Pinterest (/api/v1/pinterest).",
    usage: ".pinterest <url> [q=... query=... text=...]",
    example: ".pinterest https://example.com",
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
    path: "/api/v1/pinterest",
    defaultKey: "url",
    title: "Pinterest",
    usage: ".pinterest <url> [q=... query=... text=...]",
    example: ".pinterest https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
