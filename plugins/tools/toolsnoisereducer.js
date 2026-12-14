const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsnoisereducer",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Noise Reducer (/api/v1/tools/noise-reducer).",
    usage: ".toolsnoisereducer <url> [audio=... link=... mode=...]",
    example: ".toolsnoisereducer https://example.com",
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
    path: "/api/v1/tools/noise-reducer",
    defaultKey: "url",
    title: "Tools - Noise Reducer",
    usage: ".toolsnoisereducer <url> [audio=... link=... mode=...]",
    example: ".toolsnoisereducer https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
