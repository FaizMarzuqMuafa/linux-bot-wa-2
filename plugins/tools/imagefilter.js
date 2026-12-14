const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "imagefilter",
    alias: [],
    category: "tools",
    description: "Endpoint Image - Filter (/api/v1/image/filter).",
    usage: ".imagefilter <url> [filter=...]",
    example: ".imagefilter https://example.com",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/image/filter",
    defaultKey: "url",
    title: "Image - Filter",
    usage: ".imagefilter <url> [filter=...]",
    example: ".imagefilter https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
