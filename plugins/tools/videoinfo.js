const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "videoinfo",
    alias: [],
    category: "tools",
    description: "Endpoint Video - Info (/api/v1/video/info).",
    usage: ".videoinfo <url>",
    example: ".videoinfo https://example.com",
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
    path: "/api/v1/video/info",
    defaultKey: "url",
    title: "Video - Info",
    usage: ".videoinfo <url>",
    example: ".videoinfo https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
