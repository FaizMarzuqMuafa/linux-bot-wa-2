const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "systemping",
    alias: [],
    category: "info",
    description: "Checks API availability and server response time. Zero quota deduction (free of cost).",
    usage: ".systemping",
    example: ".systemping",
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
    path: "/api/v1/system/ping",
    defaultKey: null,
    title: "Ping Latency Test",
    usage: ".systemping",
    example: ".systemping"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
