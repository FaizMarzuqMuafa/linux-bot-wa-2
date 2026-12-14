const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "scraperreactch",
    alias: [],
    category: "tools",
    description: "Endpoint Scraper - Reactch (/api/v1/scraper/reactch). [VIP Silver]",
    usage: ".scraperreactch <url> [link=... reaction=... emojis=...]",
    example: ".scraperreactch https://example.com",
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
    path: "/api/v1/scraper/reactch",
    defaultKey: "url",
    title: "Scraper - Reactch",
    usage: ".scraperreactch <url> [link=... reaction=... emojis=...]",
    example: ".scraperreactch https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
