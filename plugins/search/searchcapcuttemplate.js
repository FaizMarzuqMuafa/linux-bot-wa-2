const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchcapcuttemplate",
    alias: [],
    category: "search",
    description: "Mencari template CapCut berdasarkan kata kunci lengkap dengan URL video preview, cover, statistik pemakaian, d",
    usage: ".searchcapcuttemplate <q>",
    example: ".searchcapcuttemplate contoh",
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
    path: "/api/v1/search/capcut-template",
    defaultKey: "q",
    title: "CapCut Template Search",
    usage: ".searchcapcuttemplate <q>",
    example: ".searchcapcuttemplate contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
