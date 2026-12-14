const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikwebtoondaily",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Webtoon - Daily (/api/v1/komik/webtoon/daily).",
    usage: ".komikwebtoondaily <weekday> [day=... lang=...]",
    example: ".komikwebtoondaily contoh",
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
    path: "/api/v1/komik/webtoon/daily",
    defaultKey: "weekday",
    title: "Komik - Webtoon - Daily",
    usage: ".komikwebtoondaily <weekday> [day=... lang=...]",
    example: ".komikwebtoondaily contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
