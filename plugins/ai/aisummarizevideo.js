const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aisummarizevideo",
    alias: [],
    category: "ai",
    description: "Rangkum video dari semua sosial media (YouTube, TikTok, Instagram Reels, Facebook, X/Twitter, Threads, Douyin) [VIP Silver]",
    usage: ".aisummarizevideo <url>",
    example: ".aisummarizevideo https://example.com",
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
    path: "/api/v1/ai/summarize-video",
    defaultKey: "url",
    title: "AI All-Sosmed Video Summarizer",
    usage: ".aisummarizevideo <url>",
    example: ".aisummarizevideo https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
