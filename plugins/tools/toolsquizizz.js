const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsquizizz",
    alias: [],
    category: "tools",
    description: "Ekstrak seluruh pertanyaan, pilihan opsi, dan kunci jawaban dari live game session Quizizz / Wayground serta U",
    usage: ".toolsquizizz <code>",
    example: ".toolsquizizz contoh",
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
    path: "/api/v1/tools/quizizz",
    defaultKey: "code",
    title: "Quizizz & Wayground Game Questions & Answers",
    usage: ".toolsquizizz <code>",
    example: ".toolsquizizz contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
