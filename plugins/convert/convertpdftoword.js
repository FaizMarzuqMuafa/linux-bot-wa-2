const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertpdftoword",
    alias: [],
    category: "convert",
    description: "Konversi dokumen PDF menjadi file Microsoft Word (.docx) yang dapat diedit.",
    usage: ".convertpdftoword <url>",
    example: ".convertpdftoword https://example.com",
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
    path: "/api/v1/convert/pdf-to-word",
    defaultKey: "url",
    title: "PDF to Word Converter",
    usage: ".convertpdftoword <url>",
    example: ".convertpdftoword https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
