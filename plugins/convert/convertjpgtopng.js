const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertjpgtopng",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Jpg To Png (/api/v1/convert/jpg-to-png).",
    usage: ".convertjpgtopng <url> [image=... quality=... width=...]",
    example: ".convertjpgtopng https://example.com",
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
    path: "/api/v1/convert/jpg-to-png",
    defaultKey: "url",
    title: "Convert - Jpg To Png",
    usage: ".convertjpgtopng <url> [image=... quality=... width=...]",
    example: ".convertjpgtopng https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
