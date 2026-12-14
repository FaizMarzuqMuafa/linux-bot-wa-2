const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsunwatermark",
    alias: [],
    category: "tools",
    description: "Menghapus watermark/logo dari video MP4 menggunakan FFmpeg Delogo Inpainting Engine dengan preset area (top-le [VIP Gold]",
    usage: ".toolsunwatermark <url> [area=... x=... y=...]",
    example: ".toolsunwatermark https://example.com",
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
    path: "/api/v1/tools/unwatermark",
    defaultKey: "url",
    title: "Video Watermark Remover",
    usage: ".toolsunwatermark <url> [area=... x=... y=...]",
    example: ".toolsunwatermark https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
