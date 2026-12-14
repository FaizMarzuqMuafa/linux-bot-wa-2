const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertimagetotiff",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Image To Tiff (/api/v1/convert/image-to-tiff).",
    usage: ".convertimagetotiff <url> [image=... quality=... width=...]",
    example: ".convertimagetotiff https://example.com",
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
    path: "/api/v1/convert/image-to-tiff",
    defaultKey: "url",
    title: "Convert - Image To Tiff",
    usage: ".convertimagetotiff <url> [image=... quality=... width=...]",
    example: ".convertimagetotiff https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
