const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadscribd",
    alias: [],
    category: "download",
    description: "Endpoint Download - Scribd (/api/v1/download/scribd).",
    usage: ".downloadscribd <url> [link=...]",
    example: ".downloadscribd https://example.com",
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
    path: "/api/v1/download/scribd",
    defaultKey: "url",
    title: "Download - Scribd",
    usage: ".downloadscribd <url> [link=...]",
    example: ".downloadscribd https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
