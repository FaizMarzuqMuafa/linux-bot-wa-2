const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "soaltkasmp",
    alias: [],
    category: "tools",
    description: "Endpoint Soal Tka - Smp (/api/v1/soal-tka/smp).",
    usage: ".soaltkasmp <session> [sessionId=... answer=...]",
    example: ".soaltkasmp contoh",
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
    path: "/api/v1/soal-tka/smp",
    defaultKey: "session",
    title: "Soal Tka - Smp",
    usage: ".soaltkasmp <session> [sessionId=... answer=...]",
    example: ".soaltkasmp contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
