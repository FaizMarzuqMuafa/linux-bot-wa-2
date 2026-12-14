const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "islamichadits",
    alias: [],
    category: "religi",
    description: "Endpoint Islamic - Hadits (/api/v1/islamic/hadits).",
    usage: ".islamichadits <perawi> [kitab=... slug=... nomor=...]",
    example: ".islamichadits contoh",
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
    path: "/api/v1/islamic/hadits",
    defaultKey: "perawi",
    title: "Islamic - Hadits",
    usage: ".islamichadits <perawi> [kitab=... slug=... nomor=...]",
    example: ".islamichadits contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
