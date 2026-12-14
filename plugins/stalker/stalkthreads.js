const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkthreads",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Threads (/api/v1/stalk/threads).",
    usage: ".stalkthreads <username> [user=... id=... q=...]",
    example: ".stalkthreads contoh",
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
    path: "/api/v1/stalk/threads",
    defaultKey: "username",
    title: "Stalk - Threads",
    usage: ".stalkthreads <username> [user=... id=... q=...]",
    example: ".stalkthreads contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
