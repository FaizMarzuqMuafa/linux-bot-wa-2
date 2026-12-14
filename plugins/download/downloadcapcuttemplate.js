const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "downloadcapcuttemplate",
    alias: [],
    category: "download",
    description: "Mengunduh dan mem-parse paket ZIP draft template CapCut langsung dari URL templateUrl/draftUrl atau ID templat",
    usage: ".downloadcapcuttemplate <url>",
    example: ".downloadcapcuttemplate https://example.com",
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
    path: "/api/v1/download/capcut-template",
    defaultKey: "url",
    title: "CapCut Template Draft Download",
    usage: ".downloadcapcuttemplate <url>",
    example: ".downloadcapcuttemplate https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
