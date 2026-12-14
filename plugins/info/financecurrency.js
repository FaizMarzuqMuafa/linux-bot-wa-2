const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "financecurrency",
    alias: [],
    category: "info",
    description: "Konversi nilai tukar mata uang asing real-time mid-market rate global dengan dukungan 160+ mata uang dunia (US",
    usage: ".financecurrency <from> [to=... amount=... list=...]",
    example: ".financecurrency contoh",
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
    path: "/api/v1/finance/currency",
    defaultKey: "from",
    title: "Real-Time Currency Converter & Kurs Valas",
    usage: ".financecurrency <from> [to=... amount=... list=...]",
    example: ".financecurrency contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
