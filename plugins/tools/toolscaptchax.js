const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolscaptchax",
    alias: [],
    category: "tools",
    description: "All-in-one universal captcha solver API. Mendukung Turnstile, reCAPTCHA v3, hCaptcha, Cloudflare Challenge (cf [VIP Silver]",
    usage: ".toolscaptchax <type> [sitekey=... siteurl=... url=...]",
    example: ".toolscaptchax contoh",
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
    path: "/api/v1/tools/captchax",
    defaultKey: "type",
    title: "CaptchaX Universal Solver",
    usage: ".toolscaptchax <type> [sitekey=... siteurl=... url=...]",
    example: ".toolscaptchax contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
