const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "islamicmurottal",
    alias: [],
    category: "religi",
    description: "Endpoint Islamic - Murottal (/api/v1/islamic/murottal).",
    usage: ".islamicmurottal <surah> [id=... nomor=...]",
    example: ".islamicmurottal contoh",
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
    path: "/api/v1/islamic/murottal",
    defaultKey: "surah",
    title: "Islamic - Murottal",
    usage: ".islamicmurottal <surah> [id=... nomor=...]",
    example: ".islamicmurottal contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
