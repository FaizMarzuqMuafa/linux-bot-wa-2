const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "islamicarbain",
    alias: [],
    category: "religi",
    description: "Endpoint Islamic - Arbain (/api/v1/islamic/arbain).",
    usage: ".islamicarbain <nomor> [no=... id=...]",
    example: ".islamicarbain contoh",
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
    path: "/api/v1/islamic/arbain",
    defaultKey: "nomor",
    title: "Islamic - Arbain",
    usage: ".islamicarbain <nomor> [no=... id=...]",
    example: ".islamicarbain contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
