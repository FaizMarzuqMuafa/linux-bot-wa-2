const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsfriendlycaptcha",
    alias: [],
    category: "tools",
    description: "Bypass Friendly Captcha Proof-of-Work solver secara instan menggunakan solver resmi. [VIP Silver]",
    usage: ".toolsfriendlycaptcha <sitekey> [timeout=...]",
    example: ".toolsfriendlycaptcha contoh",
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
    path: "/api/v1/tools/friendly-captcha",
    defaultKey: "sitekey",
    title: "Bypass Friendly Captcha PoW",
    usage: ".toolsfriendlycaptcha <sitekey> [timeout=...]",
    example: ".toolsfriendlycaptcha contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
