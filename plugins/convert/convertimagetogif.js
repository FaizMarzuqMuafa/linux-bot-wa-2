const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertimagetogif",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Image To Gif (/api/v1/convert/image-to-gif).",
    usage: ".convertimagetogif <url> [image=... quality=... width=...]",
    example: ".convertimagetogif https://example.com",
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
    path: "/api/v1/convert/image-to-gif",
    defaultKey: "url",
    title: "Convert - Image To Gif",
    usage: ".convertimagetogif <url> [image=... quality=... width=...]",
    example: ".convertimagetogif https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
