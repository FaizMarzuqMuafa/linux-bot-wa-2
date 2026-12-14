const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolssoaltka",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Soal Tka (/api/v1/tools/soal-tka).",
    usage: ".toolssoaltka <target>",
    example: ".toolssoaltka contoh",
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
    path: "/api/v1/tools/soal-tka",
    defaultKey: "target",
    title: "Tools - Soal Tka",
    usage: ".toolssoaltka <target>",
    example: ".toolssoaltka contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
