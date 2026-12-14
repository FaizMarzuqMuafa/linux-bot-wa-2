const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "islamickiblat",
    alias: [],
    category: "religi",
    description: "Endpoint Islamic - Kiblat (/api/v1/islamic/kiblat).",
    usage: ".islamickiblat <kota> [city=... lat=... latitude=...]",
    example: ".islamickiblat contoh",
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
    path: "/api/v1/islamic/kiblat",
    defaultKey: "kota",
    title: "Islamic - Kiblat",
    usage: ".islamickiblat <kota> [city=... lat=... latitude=...]",
    example: ".islamickiblat contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
