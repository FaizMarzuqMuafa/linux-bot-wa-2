const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "financehargabitcoin",
    alias: [],
    category: "info",
    description: "Endpoint Finance - Harga Bitcoin (/api/v1/finance/harga-bitcoin).",
    usage: ".financehargabitcoin",
    example: ".financehargabitcoin",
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
    path: "/api/v1/finance/harga-bitcoin",
    defaultKey: null,
    title: "Finance - Harga Bitcoin",
    usage: ".financehargabitcoin",
    example: ".financehargabitcoin"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
