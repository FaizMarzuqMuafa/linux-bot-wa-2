const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "photoboxgenerate",
    alias: [],
    category: "maker",
    description: "Endpoint Photobox - Generate (/api/photobox/generate).",
    usage: ".photoboxgenerate <mode> [theme=... themeId=... layout=...]",
    example: ".photoboxgenerate contoh",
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
    path: "/api/photobox/generate",
    defaultKey: "mode",
    title: "Photobox - Generate",
    usage: ".photoboxgenerate <mode> [theme=... themeId=... layout=...]",
    example: ".photoboxgenerate contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
