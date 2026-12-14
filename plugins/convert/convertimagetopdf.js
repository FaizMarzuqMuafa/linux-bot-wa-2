const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertimagetopdf",
    alias: [],
    category: "convert",
    description: "Bungkus satu atau beberapa gambar dokumen menjadi file dokumen PDF siap cetak.",
    usage: ".convertimagetopdf <url>",
    example: ".convertimagetopdf https://example.com",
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
    path: "/api/v1/convert/image-to-pdf",
    defaultKey: "url",
    title: "Image to PDF Converter",
    usage: ".convertimagetopdf <url>",
    example: ".convertimagetopdf https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
