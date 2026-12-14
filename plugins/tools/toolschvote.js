const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolschvote",
    alias: [],
    category: "tools",
    description: "Mengirimkan vote ke polling Saluran WhatsApp (WhatsApp Channel Poll) secara otomatis. [VIP Silver]",
    usage: ".toolschvote <url> [option=...]",
    example: ".toolschvote https://example.com",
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
    path: "/api/v1/tools/chvote",
    defaultKey: "url",
    title: "Tools - Chvote",
    usage: ".toolschvote <url> [option=...]",
    example: ".toolschvote https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
