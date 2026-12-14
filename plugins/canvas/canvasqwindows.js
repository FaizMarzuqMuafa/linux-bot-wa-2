const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasqwindows",
    alias: [],
    category: "canvas",
    description: "Endpoint Canvas - Qwindows (/api/v1/canvas/qwindows).",
    usage: ".canvasqwindows <text> [q=... font=...]",
    example: ".canvasqwindows contoh",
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
    path: "/api/v1/canvas/qwindows",
    defaultKey: "text",
    title: "Canvas - Qwindows",
    usage: ".canvasqwindows <text> [q=... font=...]",
    example: ".canvasqwindows contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
