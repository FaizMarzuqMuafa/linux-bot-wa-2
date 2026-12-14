const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadinstagram",
    alias: [],
    category: "download",
    description: "Unduh video Reels, Post video, Foto, dan carousel Instagram berkualitas HD tanpa watermark. Otomatis tersimpan",
    usage: ".downloadinstagram <url>",
    example: ".downloadinstagram https://example.com",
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
    path: "/api/v1/download/instagram",
    defaultKey: "url",
    title: "Instagram Downloader",
    usage: ".downloadinstagram <url>",
    example: ".downloadinstagram https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
