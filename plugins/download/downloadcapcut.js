const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadcapcut",
    alias: [],
    category: "download",
    description: "Download video template CapCut tanpa watermark langsung dari capcut.com beserta detail metadata, cover/thumbna",
    usage: ".downloadcapcut <url>",
    example: ".downloadcapcut https://example.com",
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
    path: "/api/v1/download/capcut",
    defaultKey: "url",
    title: "CapCut Downloader",
    usage: ".downloadcapcut <url>",
    example: ".downloadcapcut https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
