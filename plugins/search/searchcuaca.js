const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchcuaca",
    alias: [],
    category: "search",
    description: "Mencari data prakiraan cuaca resmi BMKG di seluruh wilayah Indonesia (provinsi, kota, kabupaten, kecamatan, hi",
    usage: ".searchcuaca <daerah>",
    example: ".searchcuaca contoh",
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
    path: "/api/v1/search/cuaca",
    defaultKey: "daerah",
    title: "BMKG Prakiraan Cuaca Indonesia",
    usage: ".searchcuaca <daerah>",
    example: ".searchcuaca contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
