const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolswebtoapk",
    alias: [],
    category: "tools",
    description: "Kompilasi website atau web app menjadi file aplikasi Android APK murni siap install secara otomatis. Dilengkap [VIP Silver]",
    usage: ".toolswebtoapk <url> [name=... package=... version=...]",
    example: ".toolswebtoapk https://example.com",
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
    path: "/api/v1/tools/webtoapk",
    defaultKey: "url",
    title: "Web to APK Compiler",
    usage: ".toolswebtoapk <url> [name=... package=... version=...]",
    example: ".toolswebtoapk https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
