const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasbrathd",
    alias: [],
    category: "canvas",
    description: "Membuat gambar meme Brat Ultra HD (resolusi hingga 2048x2048) tajam & jernih tanpa blur default. Mendukung pil",
    usage: ".canvasbrathd <text>",
    example: ".canvasbrathd contoh",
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
    path: "/api/v1/canvas/brat-hd",
    defaultKey: "text",
    title: "Brat HD Generator (2048px Ultra Sharp & Custom Theme)",
    usage: ".canvasbrathd <text>",
    example: ".canvasbrathd contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
