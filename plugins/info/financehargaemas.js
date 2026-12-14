const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "financehargaemas",
    alias: [],
    category: "info",
    description: "Endpoint Finance - Harga Emas (/api/v1/finance/harga-emas).",
    usage: ".financehargaemas",
    example: ".financehargaemas",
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
    path: "/api/v1/finance/harga-emas",
    defaultKey: null,
    title: "Finance - Harga Emas",
    usage: ".financehargaemas",
    example: ".financehargaemas"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
