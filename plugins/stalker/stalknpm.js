const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalknpm",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Npm (/api/v1/stalk/npm).",
    usage: ".stalknpm <package> [name=... query=... q=...]",
    example: ".stalknpm contoh",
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
    path: "/api/v1/stalk/npm",
    defaultKey: "package",
    title: "Stalk - Npm",
    usage: ".stalknpm <package> [name=... query=... q=...]",
    example: ".stalknpm contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
