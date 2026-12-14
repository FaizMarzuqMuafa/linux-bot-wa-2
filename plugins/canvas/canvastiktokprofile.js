const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvastiktokprofile",
    alias: [],
    category: "canvas",
    description: "Membuat gambar mock/fake profile TikTok 100% realistis dari template screenshot 1080x2344. Mendukung edit foto",
    usage: ".canvastiktokprofile <name> [verified=... username=... avatar=...]",
    example: ".canvastiktokprofile contoh",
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
    path: "/api/v1/canvas/tiktok-profile",
    defaultKey: "name",
    title: "TikTok Fake Profile Generator",
    usage: ".canvastiktokprofile <name> [verified=... username=... avatar=...]",
    example: ".canvastiktokprofile contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
