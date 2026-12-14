const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "filemime",
    alias: [],
    category: "tools",
    description: "Endpoint File - Mime (/api/v1/file/mime).",
    usage: ".filemime <ext> [file=...]",
    example: ".filemime contoh",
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
    path: "/api/v1/file/mime",
    defaultKey: "ext",
    title: "File - Mime",
    usage: ".filemime <ext> [file=...]",
    example: ".filemime contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
