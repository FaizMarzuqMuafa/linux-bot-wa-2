const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadmediafire",
    alias: [],
    category: "download",
    description: "Unduh file, dokumen, APK, foto, dan arsip langsung dari tautan MediaFire tanpa harus membuka browser maupun me",
    usage: ".downloadmediafire <url>",
    example: ".downloadmediafire https://example.com",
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
    path: "/api/v1/download/mediafire",
    defaultKey: "url",
    title: "MediaFire Downloader",
    usage: ".downloadmediafire <url>",
    example: ".downloadmediafire https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
