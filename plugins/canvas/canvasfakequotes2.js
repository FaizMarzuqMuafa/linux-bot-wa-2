const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasfakequotes2",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Fakequotes2 (/api/v1/canvas/fakequotes2).",
    usage: ".canvasfakequotes2 <text> [quote=...]",
    example: ".canvasfakequotes2 contoh",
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
    path: "/api/v1/canvas/fakequotes2",
    defaultKey: "text",
    title: "Canvas - Fakequotes2",
    usage: ".canvasfakequotes2 <text> [quote=...]",
    example: ".canvasfakequotes2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
