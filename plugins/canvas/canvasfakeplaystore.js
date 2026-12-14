const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakeplaystore",
    alias: [],
    category: "canvas",
    description: "Buat screenshot halaman aplikasi Google Play Store (Dark Mode Material 3) 1:1 dengan custom nama aplikasi, dev",
    usage: ".canvasfakeplaystore <nama>",
    example: ".canvasfakeplaystore contoh",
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
    path: "/api/v1/canvas/fakeplaystore",
    defaultKey: "nama",
    title: "Fake Play Store App Generator",
    usage: ".canvasfakeplaystore <nama>",
    example: ".canvasfakeplaystore contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
