const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "textbase64",
    alias: [],
    category: "tools",
    description: "Encode string teks UTF-8 ke format Base64 atau sebaliknya (decode).",
    usage: ".textbase64 <text>",
    example: ".textbase64 contoh",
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
    path: "/api/v1/text/base64",
    defaultKey: "text",
    title: "Base64 Encoder & Decoder",
    usage: ".textbase64 <text>",
    example: ".textbase64 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
