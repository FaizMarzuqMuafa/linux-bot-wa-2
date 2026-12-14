const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasstoryedit",
    alias: [],
    category: "canvas",
    description: "Membuat video MP4 vertikal (9:16) animasi storytelling aesthetic 'Waterfall Vibes' lengkap dengan sound musik ",
    usage: ".canvasstoryedit <url> [type=... title=... titlePrefix=...]",
    example: ".canvasstoryedit https://example.com",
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
    path: "/api/v1/canvas/storyedit",
    defaultKey: "url",
    title: "Story Edit Video / Canvas Generator",
    usage: ".canvasstoryedit <url> [type=... title=... titlePrefix=...]",
    example: ".canvasstoryedit https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
