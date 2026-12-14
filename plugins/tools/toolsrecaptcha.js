const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsrecaptcha",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Recaptcha (/api/v1/tools/recaptcha). [VIP Silver]",
    usage: ".toolsrecaptcha <url> [sitekey=...]",
    example: ".toolsrecaptcha https://example.com",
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
    path: "/api/v1/tools/recaptcha",
    defaultKey: "url",
    title: "Tools - Recaptcha",
    usage: ".toolsrecaptcha <url> [sitekey=...]",
    example: ".toolsrecaptcha https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
