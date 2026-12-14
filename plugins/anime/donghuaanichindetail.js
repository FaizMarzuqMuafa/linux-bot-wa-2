const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "donghuaanichindetail",
    alias: [],
    category: "anime",
    description: "Endpoint Donghua - Anichin - Detail (/api/v1/donghua/anichin/detail).",
    usage: ".donghuaanichindetail <slug> [url=... id=...]",
    example: ".donghuaanichindetail contoh",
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
    path: "/api/v1/donghua/anichin/detail",
    defaultKey: "slug",
    title: "Donghua - Anichin - Detail",
    usage: ".donghuaanichindetail <slug> [url=... id=...]",
    example: ".donghuaanichindetail contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
