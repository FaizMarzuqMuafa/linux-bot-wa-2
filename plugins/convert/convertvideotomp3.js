const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertvideotomp3",
    alias: [],
    category: "convert",
    description: "Ekstrak audio berkualitas tinggi dari file video publik ke format MP3.",
    usage: ".convertvideotomp3 <url>",
    example: ".convertvideotomp3 https://example.com",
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
    path: "/api/v1/convert/video-to-mp3",
    defaultKey: "url",
    title: "Video to MP3 Converter",
    usage: ".convertvideotomp3 <url>",
    example: ".convertvideotomp3 https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
