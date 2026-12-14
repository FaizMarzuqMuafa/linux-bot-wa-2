const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolscookiecheck",
    alias: [],
    category: "tools",
    description: "Validasi status akun, cookie, dan token secara paralel sekaligus (hingga 30 item per request) untuk Netflix, G [VIP Gold]",
    usage: ".toolscookiecheck <items>",
    example: ".toolscookiecheck contoh",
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
    path: "/api/v1/tools/cookie-check",
    defaultKey: "items",
    title: "Batch Account & Cookie Validator",
    usage: ".toolscookiecheck <items>",
    example: ".toolscookiecheck contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
