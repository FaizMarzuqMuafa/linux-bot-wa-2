const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertpdftoimage",
    alias: [],
    category: "convert",
    description: "Ekstrak halaman dokumen PDF menjadi gambar format JPG/PNG beresolusi tajam.",
    usage: ".convertpdftoimage <url>",
    example: ".convertpdftoimage https://example.com",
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
    path: "/api/v1/convert/pdf-to-image",
    defaultKey: "url",
    title: "PDF to Image Converter",
    usage: ".convertpdftoimage <url>",
    example: ".convertpdftoimage https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
