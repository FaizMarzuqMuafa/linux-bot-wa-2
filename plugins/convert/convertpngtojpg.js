const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertpngtojpg",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Png To Jpg (/api/v1/convert/png-to-jpg).",
    usage: ".convertpngtojpg <url> [image=... quality=... width=...]",
    example: ".convertpngtojpg https://example.com",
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
    path: "/api/v1/convert/png-to-jpg",
    defaultKey: "url",
    title: "Convert - Png To Jpg",
    usage: ".convertpngtojpg <url> [image=... quality=... width=...]",
    example: ".convertpngtojpg https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
