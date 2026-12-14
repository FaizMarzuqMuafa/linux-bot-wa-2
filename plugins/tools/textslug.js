const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "textslug",
    alias: [],
    category: "tools",
    description: "Ubah judul artikel atau teks bebas menjadi format URL slug yang ramah SEO dan bersih.",
    usage: ".textslug <text>",
    example: ".textslug contoh",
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
    path: "/api/v1/text/slug",
    defaultKey: "text",
    title: "URL Slug Generator",
    usage: ".textslug <text>",
    example: ".textslug contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
