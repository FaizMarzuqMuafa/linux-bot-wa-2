const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkgithub",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Github (/api/v1/stalk/github).",
    usage: ".stalkgithub <username> [user=... q=...]",
    example: ".stalkgithub contoh",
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
    path: "/api/v1/stalk/github",
    defaultKey: "username",
    title: "Stalk - Github",
    usage: ".stalkgithub <username> [user=... q=...]",
    example: ".stalkgithub contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
