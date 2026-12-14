const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "photoboxrandom",
    alias: [],
    category: "maker",
    description: "Endpoint Photobox - Random (/api/photobox/random).",
    usage: ".photoboxrandom <category>",
    example: ".photoboxrandom contoh",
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
    path: "/api/photobox/random",
    defaultKey: "category",
    title: "Photobox - Random",
    usage: ".photoboxrandom <category>",
    example: ".photoboxrandom contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
