const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakenotif",
    alias: [],
    category: "canvas",
    description: "Membuat gambar mock Notifikasi Lockscreen Smartphone ultra-realistis gaya Android HyperOS / MIUI (720x1600) at",
    usage: ".canvasfakenotif <style> [username=... chat=... app=...]",
    example: ".canvasfakenotif contoh",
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
    path: "/api/v1/canvas/fakenotif",
    defaultKey: "style",
    title: "Fake Notification Lockscreen (Android & iOS)",
    usage: ".canvasfakenotif <style> [username=... chat=... app=...]",
    example: ".canvasfakenotif contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
