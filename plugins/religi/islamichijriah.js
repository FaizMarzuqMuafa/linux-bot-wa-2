const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "islamichijriah",
    alias: [],
    category: "religi",
    description: "Endpoint Islamic - Hijriah (/api/v1/islamic/hijriah).",
    usage: ".islamichijriah <tanggal> [date=...]",
    example: ".islamichijriah contoh",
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
    path: "/api/v1/islamic/hijriah",
    defaultKey: "tanggal",
    title: "Islamic - Hijriah",
    usage: ".islamichijriah <tanggal> [date=...]",
    example: ".islamichijriah contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
