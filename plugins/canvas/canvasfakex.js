const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakex",
    alias: [],
    category: "canvas",
    description: "Generator screenshot postingan Twitter / X realistis dengan dukungan centang biru (verified), statistik like, ",
    usage: ".canvasfakex <displayName> [username=... text=...]",
    example: ".canvasfakex contoh",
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
    path: "/api/v1/canvas/fakex",
    defaultKey: "displayName",
    title: "Fake X / Twitter Post Canvas",
    usage: ".canvasfakex <displayName> [username=... text=...]",
    example: ".canvasfakex contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
