const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvastopixel",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Topixel (/api/v1/canvas/topixel).",
    usage: ".canvastopixel <url> [image=... img=... level=...]",
    example: ".canvastopixel https://example.com",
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
    path: "/api/v1/canvas/topixel",
    defaultKey: "url",
    title: "Canvas - Topixel",
    usage: ".canvastopixel <url> [image=... img=... level=...]",
    example: ".canvastopixel https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
