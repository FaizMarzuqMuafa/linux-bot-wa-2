const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramacutadproviders",
    alias: [],
    category: "movie",
    description: "Endpoint Drama - Cutad - Providers (/api/v1/drama/cutad/providers).",
    usage: ".dramacutadproviders",
    example: ".dramacutadproviders",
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
    path: "/api/v1/drama/cutad/providers",
    defaultKey: null,
    title: "Drama - Cutad - Providers",
    usage: ".dramacutadproviders",
    example: ".dramacutadproviders"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
