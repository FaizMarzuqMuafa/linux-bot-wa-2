const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasstruk",
    alias: [],
    category: "canvas",
    description: "Membuat gambar struk belanja / nota thermal kasir realistis beresolusi tinggi dengan efek sobekan kertas (serr",
    usage: ".canvasstruk <store> [address=... phone=... receipt=...]",
    example: ".canvasstruk contoh",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/canvas/struk",
    defaultKey: "store",
    title: "Thermal Receipt / Struk Kasir Canvas Generator",
    usage: ".canvasstruk <store> [address=... phone=... receipt=...]",
    example: ".canvasstruk contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
