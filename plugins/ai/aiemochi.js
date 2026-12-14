const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiemochi",
    alias: [],
    category: "ai",
    description: "Cari ribuan karakter anime & AI roleplay dari aplikasi Emochi (com.flow.mobile by FlowGPT). Ekstraksi profil k",
    usage: ".aiemochi <q> [id=... mode=... take=...]",
    example: ".aiemochi contoh",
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
    path: "/api/v1/ai/emochi",
    defaultKey: "q",
    title: "Emochi AI Character Explorer & Lore",
    usage: ".aiemochi <q> [id=... mode=... take=...]",
    example: ".aiemochi contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
