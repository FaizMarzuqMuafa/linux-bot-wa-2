const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "systemstats",
    alias: [],
    category: "info",
    description: "Inspects server load average, RAM utilization, and total API volume processed.",
    usage: ".systemstats",
    example: ".systemstats",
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
    path: "/api/v1/system/stats",
    defaultKey: null,
    title: "Cluster Health Stats",
    usage: ".systemstats",
    example: ".systemstats"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
