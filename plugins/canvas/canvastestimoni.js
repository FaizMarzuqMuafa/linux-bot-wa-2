const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvastestimoni",
    alias: [],
    category: "canvas",
    description: "Membuat banner canvas testimoni toko modern dan estetik beresolusi 1080x1080 dengan 2 frame smartphone mockup ",
    usage: ".canvastestimoni <image1> [image2=... theme=... brand=...]",
    example: ".canvastestimoni contoh",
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
    path: "/api/v1/canvas/testimoni",
    defaultKey: "image1",
    title: "Dual Smartphone Testimony Canvas Generator",
    usage: ".canvastestimoni <image1> [image2=... theme=... brand=...]",
    example: ".canvastestimoni contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
