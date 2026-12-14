const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "bypasssafefileku",
    alias: [],
    category: "tools",
    description: "Bypass proteksi Cloudflare Turnstile, timer countdown 10 detik, dan redirect iklan Safefileku. Menghasilkan di [VIP Silver]",
    usage: ".bypasssafefileku <url>",
    example: ".bypasssafefileku https://example.com",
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
    path: "/api/v1/bypass/safefileku",
    defaultKey: "url",
    title: "Safefileku Bypass & Downloader",
    usage: ".bypasssafefileku <url>",
    example: ".bypasssafefileku https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
