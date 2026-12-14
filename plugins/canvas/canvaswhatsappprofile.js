const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvaswhatsappprofile",
    alias: [],
    category: "canvas",
    description: "Membuat gambar mock Info Kontak / Profil WhatsApp 100% realistis (1080x2344) langsung di-overlay dari tangkapa",
    usage: ".canvaswhatsappprofile <name> [verified=... avatar=... about=...]",
    example: ".canvaswhatsappprofile contoh",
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
    path: "/api/v1/canvas/whatsapp-profile",
    defaultKey: "name",
    title: "WhatsApp Profile / Contact Info Canvas",
    usage: ".canvaswhatsappprofile <name> [verified=... avatar=... about=...]",
    example: ".canvaswhatsappprofile contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
