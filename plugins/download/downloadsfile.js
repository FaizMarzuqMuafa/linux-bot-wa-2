const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadsfile",
    alias: [],
    category: "download",
    description: "Unduh file, APK, dokumen, dan arsip langsung dari tautan Sfile (sfile.mobi / sfile.co) tanpa melewati timer co",
    usage: ".downloadsfile <url>",
    example: ".downloadsfile https://example.com",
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
    path: "/api/v1/download/sfile",
    defaultKey: "url",
    title: "Sfile.mobi Downloader",
    usage: ".downloadsfile <url>",
    example: ".downloadsfile https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
