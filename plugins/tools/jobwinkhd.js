const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "jobwinkhd",
    alias: [],
    category: "tools",
    description: "Endpoint Job - Wink Hd (/api/v1/job/wink-hd).",
    usage: ".jobwinkhd <job_id> [id=...]",
    example: ".jobwinkhd contoh",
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
    path: "/api/v1/job/wink-hd",
    defaultKey: "job_id",
    title: "Job - Wink Hd",
    usage: ".jobwinkhd <job_id> [id=...]",
    example: ".jobwinkhd contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
