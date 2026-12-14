const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsgetsitekey",
    alias: [],
    category: "tools",
    description: "Deteksi otomatis jenis captcha (Turnstile, reCAPTCHA v2/v3, hCaptcha, Altcha, Friendly) beserta sitekey pada t [VIP Silver]",
    usage: ".toolsgetsitekey <url>",
    example: ".toolsgetsitekey https://example.com",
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
    path: "/api/v1/tools/get-sitekey",
    defaultKey: "url",
    title: "Captcha Sitekey Detector",
    usage: ".toolsgetsitekey <url>",
    example: ".toolsgetsitekey https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
