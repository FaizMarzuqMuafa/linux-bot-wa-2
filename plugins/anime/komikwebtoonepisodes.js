const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikwebtoonepisodes",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Webtoon - Episodes (/api/v1/komik/webtoon/episodes).",
    usage: ".komikwebtoonepisodes <titleNo> [id=... lang=... offset=...]",
    example: ".komikwebtoonepisodes contoh",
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
    path: "/api/v1/komik/webtoon/episodes",
    defaultKey: "titleNo",
    title: "Komik - Webtoon - Episodes",
    usage: ".komikwebtoonepisodes <titleNo> [id=... lang=... offset=...]",
    example: ".komikwebtoonepisodes contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
