const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsaltcha",
    alias: [],
    category: "tools",
    description: "Bypass Altcha Proof-of-Work solver berbasis komputasi SHA-256 instan tanpa membuka browser. [VIP Silver]",
    usage: ".toolsaltcha <challengeurl> [challenge=... timeout=...]",
    example: ".toolsaltcha https://example.com",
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
    path: "/api/v1/tools/altcha",
    defaultKey: "challengeurl",
    title: "Bypass Altcha PoW",
    usage: ".toolsaltcha <challengeurl> [challenge=... timeout=...]",
    example: ".toolsaltcha https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
