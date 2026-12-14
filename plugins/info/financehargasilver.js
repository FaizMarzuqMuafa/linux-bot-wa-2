const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "financehargasilver",
    alias: [],
    category: "info",
    description: "Endpoint Finance - Harga Silver (/api/v1/finance/harga-silver).",
    usage: ".financehargasilver",
    example: ".financehargasilver",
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
    path: "/api/v1/finance/harga-silver",
    defaultKey: null,
    title: "Finance - Harga Silver",
    usage: ".financehargasilver",
    example: ".financehargasilver"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
