const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertwebptopng",
    alias: [],
    category: "convert",
    description: "Ubah format WebP atau stiker WhatsApp menjadi format gambar standar PNG transparan.",
    usage: ".convertwebptopng <url>",
    example: ".convertwebptopng https://example.com",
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
    path: "/api/v1/convert/webp-to-png",
    defaultKey: "url",
    title: "WebP to PNG Converter",
    usage: ".convertwebptopng <url>",
    example: ".convertwebptopng https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
