const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolswacheck",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Wacheck (/api/v1/tools/wacheck).",
    usage: ".toolswacheck <phone>",
    example: ".toolswacheck contoh",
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
    path: "/api/v1/tools/wacheck",
    defaultKey: "phone",
    title: "Tools - Wacheck",
    usage: ".toolswacheck <phone>",
    example: ".toolswacheck contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
