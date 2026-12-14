const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvascardprofile",
    alias: [],
    category: "canvas",
    description: "Hasilkan kartu identitas profil member modern dengan status online, custom role, avatar, background, dan lenca",
    usage: ".canvascardprofile <name>",
    example: ".canvascardprofile contoh",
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
    path: "/api/v1/canvas/card-profile",
    defaultKey: "name",
    title: "Profile Member Card Generator",
    usage: ".canvascardprofile <name>",
    example: ".canvascardprofile contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
