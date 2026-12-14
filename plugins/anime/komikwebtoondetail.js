const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikwebtoondetail",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Webtoon - Detail (/api/v1/komik/webtoon/detail).",
    usage: ".komikwebtoondetail <titleNo> [id=... lang=...]",
    example: ".komikwebtoondetail contoh",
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
    path: "/api/v1/komik/webtoon/detail",
    defaultKey: "titleNo",
    title: "Komik - Webtoon - Detail",
    usage: ".komikwebtoondetail <titleNo> [id=... lang=...]",
    example: ".komikwebtoondetail contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
