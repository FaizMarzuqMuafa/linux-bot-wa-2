const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertheictojpg",
    alias: [],
    category: "convert",
    description: "Ubah format foto iPhone (Apple HEIC) menjadi format gambar standar JPEG/JPG.",
    usage: ".convertheictojpg <url>",
    example: ".convertheictojpg https://example.com",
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
    path: "/api/v1/convert/heic-to-jpg",
    defaultKey: "url",
    title: "HEIC to JPG Converter",
    usage: ".convertheictojpg <url>",
    example: ".convertheictojpg https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
