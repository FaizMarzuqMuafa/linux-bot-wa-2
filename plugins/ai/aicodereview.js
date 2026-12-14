const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aicodereview",
    alias: [],
    category: "ai",
    description: "Audit potongan kode untuk mendeteksi celah keamanan (SQLi, XSS, IDOR), bug logika, dan menghasilkan kode refac [VIP Silver]",
    usage: ".aicodereview <code> [language=...]",
    example: ".aicodereview contoh",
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
    path: "/api/v1/ai/code-review",
    defaultKey: "code",
    title: "AI Security Audit & Code Reviewer",
    usage: ".aicodereview <code> [language=...]",
    example: ".aicodereview contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
