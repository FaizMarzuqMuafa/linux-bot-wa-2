const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertimagetoico",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Image To Ico (/api/v1/convert/image-to-ico).",
    usage: ".convertimagetoico <url> [image=... quality=... width=...]",
    example: ".convertimagetoico https://example.com",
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
    path: "/api/v1/convert/image-to-ico",
    defaultKey: "url",
    title: "Convert - Image To Ico",
    usage: ".convertimagetoico <url> [image=... quality=... width=...]",
    example: ".convertimagetoico https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
