const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "scrapertext",
    alias: [],
    category: "tools",
    description: "Endpoint Scraper - Text (/api/v1/scraper/text). [VIP Silver]",
    usage: ".scrapertext <url>",
    example: ".scrapertext https://example.com",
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
    path: "/api/v1/scraper/text",
    defaultKey: "url",
    title: "Scraper - Text",
    usage: ".scrapertext <url>",
    example: ".scrapertext https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
