const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkml2",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Ml (/api/v1/stalk/ml).",
    usage: ".stalkml2 <id> [userId=... gameId=... zoneId=...]",
    example: ".stalkml2 contoh",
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
    path: "/api/v1/stalk/ml",
    defaultKey: "id",
    title: "Stalk - Ml",
    usage: ".stalkml2 <id> [userId=... gameId=... zoneId=...]",
    example: ".stalkml2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
