const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadlemon8",
    alias: [],
    category: "download",
    description: "Download postingan foto, slideshow HD, dan video dari Lemon8 tanpa watermark. Otomatis tersimpan dan disajikan [VIP Gold]",
    usage: ".downloadlemon8 <url>",
    example: ".downloadlemon8 https://example.com",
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
    path: "/api/v1/download/lemon8",
    defaultKey: "url",
    title: "Lemon8 Downloader",
    usage: ".downloadlemon8 <url>",
    example: ".downloadlemon8 https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
