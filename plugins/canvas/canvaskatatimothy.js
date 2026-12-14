const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvaskatatimothy",
    alias: [],
    category: "canvas",
    description: "Membuat gambar quotes Canvas Kata Timothy Ronald dengan judul headline (glow biru-oranye) dan deskripsi kustom",
    usage: ".canvaskatatimothy <judul>",
    example: ".canvaskatatimothy contoh",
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
    path: "/api/v1/canvas/katatimothy",
    defaultKey: "judul",
    title: "Canvas Kata Timothy",
    usage: ".canvaskatatimothy <judul>",
    example: ".canvaskatatimothy contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
