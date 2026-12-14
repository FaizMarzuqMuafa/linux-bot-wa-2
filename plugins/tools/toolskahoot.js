const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolskahoot",
    alias: [],
    category: "tools",
    description: "Ekstrak seluruh pertanyaan, pilihan ganda, dan kunci jawaban benar kuis Kahoot! via UUID, tautan kuis, maupun ",
    usage: ".toolskahoot <id> [query=... limit=...]",
    example: ".toolskahoot contoh",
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
    path: "/api/v1/tools/kahoot",
    defaultKey: "id",
    title: "Kahoot Quiz Answers & Search",
    usage: ".toolskahoot <id> [query=... limit=...]",
    example: ".toolskahoot contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
