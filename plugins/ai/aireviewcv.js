const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aireviewcv",
    alias: [],
    category: "ai",
    description: "Evaluasi CV terhadap standar ATS: skor kecocokan (0-100), kelemahan, missing keywords, dan saran perbaikan kal [VIP Silver]",
    usage: ".aireviewcv <text> [role=...]",
    example: ".aireviewcv contoh",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const OPTS = {
    method: "POST",
    path: "/api/v1/ai/review-cv",
    defaultKey: "text",
    title: "AI ATS CV Reviewer & Scorer",
    usage: ".aireviewcv <text> [role=...]",
    example: ".aireviewcv contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
