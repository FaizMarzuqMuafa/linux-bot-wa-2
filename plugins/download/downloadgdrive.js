const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadgdrive",
    alias: [],
    category: "download",
    description: "Endpoint Download - Gdrive (/api/v1/download/gdrive).",
    usage: ".downloadgdrive <url> [id=... link=...]",
    example: ".downloadgdrive https://example.com",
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
    path: "/api/v1/download/gdrive",
    defaultKey: "url",
    title: "Download - Gdrive",
    usage: ".downloadgdrive <url> [id=... link=...]",
    example: ".downloadgdrive https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
