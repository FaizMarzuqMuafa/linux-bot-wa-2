const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolskasada",
    alias: [],
    category: "tools",
    description: "Bypass sistem anti-bot Kasada PoW dan mengambil header x-kpsdk-ct, x-kpsdk-cd, serta session cookies. [VIP Gold]",
    usage: ".toolskasada <url> [timeout=...]",
    example: ".toolskasada https://example.com",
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
    path: "/api/v1/tools/kasada",
    defaultKey: "url",
    title: "Bypass Kasada Anti-Bot",
    usage: ".toolskasada <url> [timeout=...]",
    example: ".toolskasada https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
