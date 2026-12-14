const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasprofilecard",
    alias: [],
    category: "canvas",
    description: "Generator Profile Card fleksibel dengan orientasi Portrait atau Landscape, 6 template background bawaan atau b",
    usage: ".canvasprofilecard <orientation> [bg=... font=... name=...]",
    example: ".canvasprofilecard contoh",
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
    path: "/api/v1/canvas/profile-card",
    defaultKey: "orientation",
    title: "Custom Profile Card Generator",
    usage: ".canvasprofilecard <orientation> [bg=... font=... name=...]",
    example: ".canvasprofilecard contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
