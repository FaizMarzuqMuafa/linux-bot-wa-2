const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakedana",
    alias: [],
    category: "canvas",
    description: "Membuat gambar fake tampilan DANA e-wallet dengan custom baterai, jam, isi saldo, dan ikon mata.",
    usage: ".canvasfakedana <battery> [jam=... saldo=... showEye=...]",
    example: ".canvasfakedana contoh",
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
    path: "/api/v1/canvas/fakedana",
    defaultKey: "battery",
    title: "Fake Dana Generator",
    usage: ".canvasfakedana <battery> [jam=... saldo=... showEye=...]",
    example: ".canvasfakedana contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
