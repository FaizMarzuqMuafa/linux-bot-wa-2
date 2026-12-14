const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchmotor",
    alias: [],
    category: "search",
    description: "Endpoint Search - Motor (/api/v1/search/motor).",
    usage: ".searchmotor <q> [query=... brand=... nama=...]",
    example: ".searchmotor contoh",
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
    path: "/api/v1/search/motor",
    defaultKey: "q",
    title: "Search - Motor",
    usage: ".searchmotor <q> [query=... brand=... nama=...]",
    example: ".searchmotor contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
