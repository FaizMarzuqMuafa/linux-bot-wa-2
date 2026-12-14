const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolscloudflare",
    alias: [],
    category: "tools",
    description: "Bypass proteksi Cloudflare 5s / Under Attack mode / WAF. Menghasilkan cookie cf_clearance, user-agent valid, d [VIP Gold]",
    usage: ".toolscloudflare <url> [proxy=... timeout=...]",
    example: ".toolscloudflare https://example.com",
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
    path: "/api/v1/tools/cloudflare",
    defaultKey: "url",
    title: "Bypass Cloudflare Challenge (cf_clearance)",
    usage: ".toolscloudflare <url> [proxy=... timeout=...]",
    example: ".toolscloudflare https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
