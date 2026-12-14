const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsrecaptchav3",
    alias: [],
    category: "tools",
    description: "Bypass Google reCAPTCHA v3 instan tanpa browser. Menghasilkan skor tinggi (0.7 - 0.9) untuk submit form atau a [VIP Silver]",
    usage: ".toolsrecaptchav3 <sitekey> [siteurl=... action=... timeout=...]",
    example: ".toolsrecaptchav3 contoh",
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
    path: "/api/v1/tools/recaptcha-v3",
    defaultKey: "sitekey",
    title: "Bypass Google reCAPTCHA v3",
    usage: ".toolsrecaptchav3 <sitekey> [siteurl=... action=... timeout=...]",
    example: ".toolsrecaptchav3 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
