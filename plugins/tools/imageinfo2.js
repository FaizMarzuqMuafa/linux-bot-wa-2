const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "imageinfo2",
    alias: [],
    category: "tools",
    description: "Endpoint Image - Info (/api/v1/image/info).",
    usage: ".imageinfo2 <url>",
    example: ".imageinfo2 https://example.com",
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
    path: "/api/v1/image/info",
    defaultKey: "url",
    title: "Image - Info",
    usage: ".imageinfo2 <url>",
    example: ".imageinfo2 https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
