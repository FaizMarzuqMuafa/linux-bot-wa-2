const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "donghuaanichinstream",
    alias: [],
    category: "anime",
    description: "Endpoint Donghua - Anichin - Stream (/api/v1/donghua/anichin/stream).",
    usage: ".donghuaanichinstream <slug> [url=... id=...]",
    example: ".donghuaanichinstream contoh",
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
    path: "/api/v1/donghua/anichin/stream",
    defaultKey: "slug",
    title: "Donghua - Anichin - Stream",
    usage: ".donghuaanichinstream <slug> [url=... id=...]",
    example: ".donghuaanichinstream contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
