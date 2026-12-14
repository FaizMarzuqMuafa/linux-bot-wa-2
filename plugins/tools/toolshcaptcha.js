const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolshcaptcha",
    alias: [],
    category: "tools",
    description: "Bypass hCaptcha checkbox token extractor. Menyelesaikan tantangan checkbox hCaptcha secara otomatis. [VIP Gold]",
    usage: ".toolshcaptcha <sitekey> [siteurl=... rqdata=... timeout=...]",
    example: ".toolshcaptcha contoh",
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
    path: "/api/v1/tools/hcaptcha",
    defaultKey: "sitekey",
    title: "Bypass hCaptcha Solver",
    usage: ".toolshcaptcha <sitekey> [siteurl=... rqdata=... timeout=...]",
    example: ".toolshcaptcha contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
