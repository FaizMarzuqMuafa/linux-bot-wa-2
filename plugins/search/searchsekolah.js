const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchsekolah",
    alias: [],
    category: "search",
    description: "Endpoint Search - Sekolah (/api/v1/search/sekolah).",
    usage: ".searchsekolah <q> [query=... nama=... sekolah=...]",
    example: ".searchsekolah contoh",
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
    path: "/api/v1/search/sekolah",
    defaultKey: "q",
    title: "Search - Sekolah",
    usage: ".searchsekolah <q> [query=... nama=... sekolah=...]",
    example: ".searchsekolah contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
