const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikkomikulatest",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Komiku - Latest (/api/v1/komik/komiku/latest).",
    usage: ".komikkomikulatest",
    example: ".komikkomikulatest",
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
    path: "/api/v1/komik/komiku/latest",
    defaultKey: null,
    title: "Komik - Komiku - Latest",
    usage: ".komikkomikulatest",
    example: ".komikkomikulatest"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
