const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "photoboxthemes",
    alias: [],
    category: "maker",
    description: "Endpoint Photobox - Themes (/api/photobox/themes).",
    usage: ".photoboxthemes <category> [search=...]",
    example: ".photoboxthemes contoh",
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
    path: "/api/photobox/themes",
    defaultKey: "category",
    title: "Photobox - Themes",
    usage: ".photoboxthemes <category> [search=...]",
    example: ".photoboxthemes contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
