const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsreactch",
    alias: [],
    category: "tools",
    description: "Mengirimkan reaksi emoji ke postingan saluran WhatsApp secara otomatis tanpa pairing. [VIP Silver]",
    usage: ".toolsreactch <url> [reaction=...]",
    example: ".toolsreactch https://example.com",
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
    path: "/api/v1/tools/reactch",
    defaultKey: "url",
    title: "WhatsApp Channel Reaction",
    usage: ".toolsreactch <url> [reaction=...]",
    example: ".toolsreactch https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
