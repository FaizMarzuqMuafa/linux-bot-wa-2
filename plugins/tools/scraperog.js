const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "scraperog",
    alias: [],
    category: "tools",
    description: "Endpoint Scraper - Og (/api/v1/scraper/og). [VIP Silver]",
    usage: ".scraperog <url>",
    example: ".scraperog https://example.com",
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
    path: "/api/v1/scraper/og",
    defaultKey: "url",
    title: "Scraper - Og",
    usage: ".scraperog <url>",
    example: ".scraperog https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
