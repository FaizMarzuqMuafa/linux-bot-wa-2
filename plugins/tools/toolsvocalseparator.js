const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsvocalseparator",
    alias: [],
    category: "tools",
    description: "Memisahkan vokal dan instrumen dari file audio atau video URL. Mendukung mode 'ai' (Demucs htdemucs kualitas s",
    usage: ".toolsvocalseparator <url>",
    example: ".toolsvocalseparator https://example.com",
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
    path: "/api/v1/tools/vocal-separator",
    defaultKey: "url",
    title: "Vocal & Instrumental Separator",
    usage: ".toolsvocalseparator <url>",
    example: ".toolsvocalseparator https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
