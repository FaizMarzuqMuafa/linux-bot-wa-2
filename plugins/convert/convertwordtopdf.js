const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertwordtopdf",
    alias: [],
    category: "convert",
    description: "Konversi dokumen Microsoft Word (.doc / .docx) menjadi file PDF rapi dan terkunci.",
    usage: ".convertwordtopdf <url>",
    example: ".convertwordtopdf https://example.com",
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
    path: "/api/v1/convert/word-to-pdf",
    defaultKey: "url",
    title: "Word to PDF Converter",
    usage: ".convertwordtopdf <url>",
    example: ".convertwordtopdf https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
