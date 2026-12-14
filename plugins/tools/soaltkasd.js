const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "soaltkasd",
    alias: [],
    category: "tools",
    description: "Endpoint Soal Tka - Sd (/api/v1/soal-tka/sd).",
    usage: ".soaltkasd <session> [sessionId=... answer=...]",
    example: ".soaltkasd contoh",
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
    path: "/api/v1/soal-tka/sd",
    defaultKey: "session",
    title: "Soal Tka - Sd",
    usage: ".soaltkasd <session> [sessionId=... answer=...]",
    example: ".soaltkasd contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
