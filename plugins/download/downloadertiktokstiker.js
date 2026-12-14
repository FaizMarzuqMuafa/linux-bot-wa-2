const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadertiktokstiker",
    alias: [],
    category: "download",
    description: "Endpoint Downloader - Tiktokstiker (/api/v1/downloader/tiktokstiker).",
    usage: ".downloadertiktokstiker <url> [limit=... max=... count=...]",
    example: ".downloadertiktokstiker https://example.com",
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
    path: "/api/v1/downloader/tiktokstiker",
    defaultKey: "url",
    title: "Downloader - Tiktokstiker",
    usage: ".downloadertiktokstiker <url> [limit=... max=... count=...]",
    example: ".downloadertiktokstiker https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
