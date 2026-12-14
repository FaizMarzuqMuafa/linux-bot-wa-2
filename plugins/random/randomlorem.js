const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "randomlorem",
    alias: [],
    category: "random",
    description: "Endpoint Random - Lorem (/api/v1/random/lorem).",
    usage: ".randomlorem <paras>",
    example: ".randomlorem contoh",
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
    path: "/api/v1/random/lorem",
    defaultKey: "paras",
    title: "Random - Lorem",
    usage: ".randomlorem <paras>",
    example: ".randomlorem contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
