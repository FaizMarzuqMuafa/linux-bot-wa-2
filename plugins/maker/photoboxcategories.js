const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "photoboxcategories",
    alias: [],
    category: "maker",
    description: "Endpoint Photobox - Categories (/api/photobox/categories).",
    usage: ".photoboxcategories",
    example: ".photoboxcategories",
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
    path: "/api/photobox/categories",
    defaultKey: null,
    title: "Photobox - Categories",
    usage: ".photoboxcategories",
    example: ".photoboxcategories"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
