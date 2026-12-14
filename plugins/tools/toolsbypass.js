const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsbypass",
    alias: [],
    category: "tools",
    description: "Universal all-in-one shortlink & ad-link bypass engine (18+ Engine Premium). Mendukung: SFL.gl (Safelink), Bic [VIP Gold]",
    usage: ".toolsbypass <url>",
    example: ".toolsbypass https://example.com",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/tools/bypass",
    defaultKey: "url",
    title: "Bypass Link",
    usage: ".toolsbypass <url>",
    example: ".toolsbypass https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
