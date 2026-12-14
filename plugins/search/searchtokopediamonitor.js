const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchtokopediamonitor",
    alias: [],
    category: "search",
    description: "Memantau harga produk, diskon besar / flash deal, nominal penghematan, rating, jumlah terjual, dan status Offi [VIP Gold]",
    usage: ".searchtokopediamonitor <q>",
    example: ".searchtokopediamonitor contoh",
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
    path: "/api/v1/search/tokopedia-monitor",
    defaultKey: "q",
    title: "Tokopedia Flash Sale & Live Price Monitor",
    usage: ".searchtokopediamonitor <q>",
    example: ".searchtokopediamonitor contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
