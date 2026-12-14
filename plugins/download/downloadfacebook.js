const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadfacebook",
    alias: [],
    category: "download",
    description: "Download video publik, reel, dan story Facebook dalam kualitas HD dan SD via engine SnapSave scraper berkecepa",
    usage: ".downloadfacebook <url>",
    example: ".downloadfacebook https://example.com",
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
    path: "/api/v1/download/facebook",
    defaultKey: "url",
    title: "Facebook Video Downloader",
    usage: ".downloadfacebook <url>",
    example: ".downloadfacebook https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
