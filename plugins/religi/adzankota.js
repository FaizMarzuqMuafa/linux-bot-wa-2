const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "adzankota",
    alias: [],
    category: "religi",
    description: "Mencari daftar dan ID kota atau kabupaten di seluruh Indonesia untuk keperluan penarikan jadwal sholat dan wak",
    usage: ".adzankota <q>",
    example: ".adzankota contoh",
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
    path: "/api/v1/adzan/kota",
    defaultKey: "q",
    title: "Cari Kota & Kabupaten Jadwal Sholat",
    usage: ".adzankota <q>",
    example: ".adzankota contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
