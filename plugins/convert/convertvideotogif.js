const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertvideotogif",
    alias: [],
    category: "convert",
    description: "Konversi cuplikan video animasi menjadi format file GIF ringan.",
    usage: ".convertvideotogif <url>",
    example: ".convertvideotogif https://example.com",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/convert/video-to-gif",
    defaultKey: "url",
    title: "Video to GIF Converter",
    usage: ".convertvideotogif <url>",
    example: ".convertvideotogif https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
