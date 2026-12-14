const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertimagetoavif",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Image To Avif (/api/v1/convert/image-to-avif).",
    usage: ".convertimagetoavif <url> [image=... quality=... width=...]",
    example: ".convertimagetoavif https://example.com",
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
    path: "/api/v1/convert/image-to-avif",
    defaultKey: "url",
    title: "Convert - Image To Avif",
    usage: ".convertimagetoavif <url> [image=... quality=... width=...]",
    example: ".convertimagetoavif https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
