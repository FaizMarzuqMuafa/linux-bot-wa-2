const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsturnstilemax",
    alias: [],
    category: "tools",
    description: "Bypass Cloudflare Turnstile langsung pada halaman asli website dengan navigasi browser & interaksi widget. [VIP Gold]",
    usage: ".toolsturnstilemax <url> [timeout=...]",
    example: ".toolsturnstilemax https://example.com",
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
    path: "/api/v1/tools/turnstile-max",
    defaultKey: "url",
    title: "Bypass Turnstile Max (Real Page)",
    usage: ".toolsturnstilemax <url> [timeout=...]",
    example: ".toolsturnstilemax https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
