const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchweb",
    alias: [],
    category: "search",
    description: "Executes instant web search queries returning article snippets and citation URLs.",
    usage: ".searchweb <q>",
    example: ".searchweb contoh",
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
    path: "/api/v1/search/web",
    defaultKey: "q",
    title: "Instant Web Search",
    usage: ".searchweb <q>",
    example: ".searchweb contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
