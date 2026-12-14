const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiqwencoder",
    alias: [],
    category: "ai",
    description: "AI spesialis pemrograman dan pembuatan kode dari Alibaba Cloud. Mendukung refactoring, debugging, dan pembuata",
    usage: ".aiqwencoder <prompt>",
    example: ".aiqwencoder contoh",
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
    path: "/api/v1/ai/qwen-coder",
    defaultKey: "prompt",
    title: "Qwen 2.5 Coder 32B",
    usage: ".aiqwencoder <prompt>",
    example: ".aiqwencoder contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
