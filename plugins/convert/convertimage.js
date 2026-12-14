const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertimage",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Image (/api/v1/convert/image).",
    usage: ".convertimage <url> [image=... to=... format=...]",
    example: ".convertimage https://example.com",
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
    path: "/api/v1/convert/image",
    defaultKey: "url",
    title: "Convert - Image",
    usage: ".convertimage <url> [image=... to=... format=...]",
    example: ".convertimage https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
