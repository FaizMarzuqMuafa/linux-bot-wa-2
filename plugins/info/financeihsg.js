const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "financeihsg",
    alias: [],
    category: "info",
    description: "Endpoint Finance - Ihsg (/api/v1/finance/ihsg).",
    usage: ".financeihsg",
    example: ".financeihsg",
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
    path: "/api/v1/finance/ihsg",
    defaultKey: null,
    title: "Finance - Ihsg",
    usage: ".financeihsg",
    example: ".financeihsg"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
