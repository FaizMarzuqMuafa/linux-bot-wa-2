const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasgcios",
    alias: [],
    category: "canvas",
    description: "Buat mockup kanvas info Grup WhatsApp gaya antarmuka Apple iOS lengkap dengan nama grup, deskripsi, dan total ",
    usage: ".canvasgcios <name>",
    example: ".canvasgcios contoh",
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
    path: "/api/v1/canvas/gc-ios",
    defaultKey: "name",
    title: "WhatsApp Group iOS Mockup",
    usage: ".canvasgcios <name>",
    example: ".canvasgcios contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
