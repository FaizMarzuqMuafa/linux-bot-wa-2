const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkfacebook",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Facebook (/api/v1/stalk/facebook).",
    usage: ".stalkfacebook <username> [user=... id=...]",
    example: ".stalkfacebook contoh",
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
    path: "/api/v1/stalk/facebook",
    defaultKey: "username",
    title: "Stalk - Facebook",
    usage: ".stalkfacebook <username> [user=... id=...]",
    example: ".stalkfacebook contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
