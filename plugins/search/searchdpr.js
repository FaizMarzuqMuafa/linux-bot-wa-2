const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchdpr",
    alias: [],
    category: "search",
    description: "Pencarian anggota DPR RI lintas periode (2024–2029, 2019–2024, 2014–2019, atau semua periode) berdasarkan nama",
    usage: ".searchdpr <q> [periode=... fraksi=... komisi=...]",
    example: ".searchdpr contoh",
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
    path: "/api/v1/search/dpr",
    defaultKey: "q",
    title: "Search - Anggota DPR RI",
    usage: ".searchdpr <q> [periode=... fraksi=... komisi=...]",
    example: ".searchdpr contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
