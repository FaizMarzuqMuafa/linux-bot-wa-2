const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertimagetowebp",
    alias: [],
    category: "convert",
    description: "Kompresi dan konversi gambar ke format modern Google WebP untuk kecepatan web.",
    usage: ".convertimagetowebp <url>",
    example: ".convertimagetowebp https://example.com",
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
    path: "/api/v1/convert/image-to-webp",
    defaultKey: "url",
    title: "Image to WebP Optimizer",
    usage: ".convertimagetowebp <url>",
    example: ".convertimagetowebp https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
