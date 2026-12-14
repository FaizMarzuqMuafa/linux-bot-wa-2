const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramacutadwatch",
    alias: [],
    category: "movie",
    description: "Endpoint Drama - Cutad - Watch (/api/v1/drama/cutad/watch).",
    usage: ".dramacutadwatch <url> [watchUrl=...]",
    example: ".dramacutadwatch https://example.com",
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
    path: "/api/v1/drama/cutad/watch",
    defaultKey: "url",
    title: "Drama - Cutad - Watch",
    usage: ".dramacutadwatch <url> [watchUrl=...]",
    example: ".dramacutadwatch https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
