const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadaio",
    alias: [],
    category: "download",
    description: "Universal All-in-One media downloader super lengkap dan cepat berbasis multi-engine 9xbuddy. Mendukung 100+ pl [VIP Silver]",
    usage: ".downloadaio <url>",
    example: ".downloadaio https://example.com",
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
    path: "/api/v1/download/aio",
    defaultKey: "url",
    title: "AIO Downloader (All-in-One)",
    usage: ".downloadaio <url>",
    example: ".downloadaio https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
