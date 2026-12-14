const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "systemip",
    alias: [],
    category: "info",
    description: "Detects caller public IP address, ISP provider, and country code.",
    usage: ".systemip",
    example: ".systemip",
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
    path: "/api/v1/system/ip",
    defaultKey: null,
    title: "Client IP Lookup",
    usage: ".systemip",
    example: ".systemip"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
