const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadthreads",
    alias: [],
    category: "download",
    description: "Unduh video, gambar, dan carousel dari postingan Threads (threads.net) dalam kualitas resolusi asli tanpa wate",
    usage: ".downloadthreads <url>",
    example: ".downloadthreads https://example.com",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/download/threads",
    defaultKey: "url",
    title: "Threads Downloader",
    usage: ".downloadthreads <url>",
    example: ".downloadthreads https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
