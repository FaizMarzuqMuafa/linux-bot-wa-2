const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsturnstile",
    alias: [],
    category: "tools",
    description: "Bypass Cloudflare Turnstile CAPTCHA (Mode Min / Token Generator). Menghasilkan token turnstile valid dalam 2-5 [VIP Silver]",
    usage: ".toolsturnstile <sitekey> [siteurl=... action=... timeout=...]",
    example: ".toolsturnstile contoh",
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
    path: "/api/v1/tools/turnstile",
    defaultKey: "sitekey",
    title: "Bypass Cloudflare Turnstile",
    usage: ".toolsturnstile <sitekey> [siteurl=... action=... timeout=...]",
    example: ".toolsturnstile contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
