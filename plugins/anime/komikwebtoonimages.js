const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "komikwebtoonimages",
    alias: [],
    category: "anime",
    description: "Endpoint Komik - Webtoon - Images (/api/v1/komik/webtoon/images).",
    usage: ".komikwebtoonimages <titleNo> [id=... episodeNo=... episode=...]",
    example: ".komikwebtoonimages contoh",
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
    path: "/api/v1/komik/webtoon/images",
    defaultKey: "titleNo",
    title: "Komik - Webtoon - Images",
    usage: ".komikwebtoonimages <titleNo> [id=... episodeNo=... episode=...]",
    example: ".komikwebtoonimages contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
