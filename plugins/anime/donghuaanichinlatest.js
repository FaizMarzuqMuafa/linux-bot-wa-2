const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "donghuaanichinlatest",
    alias: [],
    category: "anime",
    description: "Endpoint Donghua - Anichin - Latest (/api/v1/donghua/anichin/latest).",
    usage: ".donghuaanichinlatest <page>",
    example: ".donghuaanichinlatest contoh",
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
    path: "/api/v1/donghua/anichin/latest",
    defaultKey: "page",
    title: "Donghua - Anichin - Latest",
    usage: ".donghuaanichinlatest <page>",
    example: ".donghuaanichinlatest contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
