const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolssubdomainfinder",
    alias: [],
    category: "tools",
    description: "Melacak dan memetakan seluruh subdomain aktif dari target domain secara instan menggunakan multi-source intell",
    usage: ".toolssubdomainfinder <domain>",
    example: ".toolssubdomainfinder contoh",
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
    path: "/api/v1/tools/subdomain-finder",
    defaultKey: "domain",
    title: "Subdomain Finder",
    usage: ".toolssubdomainfinder <domain>",
    example: ".toolssubdomainfinder contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
