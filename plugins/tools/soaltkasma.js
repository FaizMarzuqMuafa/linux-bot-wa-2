const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "soaltkasma",
    alias: [],
    category: "tools",
    description: "Endpoint Soal Tka - Sma (/api/v1/soal-tka/sma).",
    usage: ".soaltkasma <session> [sessionId=... answer=...]",
    example: ".soaltkasma contoh",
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
    path: "/api/v1/soal-tka/sma",
    defaultKey: "session",
    title: "Soal Tka - Sma",
    usage: ".soaltkasma <session> [sessionId=... answer=...]",
    example: ".soaltkasma contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
