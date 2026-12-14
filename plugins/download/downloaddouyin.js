const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloaddouyin",
    alias: [],
    category: "download",
    description: "Download video Douyin (抖音) kualitas HD tanpa watermark, audio musik, dan galeri foto gambar. Otomatis tersimpa [VIP Gold]",
    usage: ".downloaddouyin <url>",
    example: ".downloaddouyin https://example.com",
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
    path: "/api/v1/download/douyin",
    defaultKey: "url",
    title: "Douyin Downloader",
    usage: ".downloaddouyin <url>",
    example: ".downloaddouyin https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
