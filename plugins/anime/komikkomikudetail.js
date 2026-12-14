const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikkomikudetail",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Komiku - Detail (/api/v1/komik/komiku/detail).",
    usage: ".komikkomikudetail <slug> [url=... title=...]",
    example: ".komikkomikudetail contoh",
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
    path: "/api/v1/komik/komiku/detail",
    defaultKey: "slug",
    title: "Komik - Komiku - Detail",
    usage: ".komikkomikudetail <slug> [url=... title=...]",
    example: ".komikkomikudetail contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
