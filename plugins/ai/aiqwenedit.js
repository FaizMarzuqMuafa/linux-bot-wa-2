const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "aiqwenedit",
    alias: [],
    category: "ai",
    description: "Manipulasi dan edit elemen visual pada gambar secara cerdas menggunakan model Qwen Vision Image Editor. [VIP Silver]",
    usage: ".aiqwenedit <url> [prompt=...]",
    example: ".aiqwenedit https://example.com",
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
    path: "/api/v1/ai/qwen-edit",
    defaultKey: "url",
    title: "Qwen AI Image Editor",
    usage: ".aiqwenedit <url> [prompt=...]",
    example: ".aiqwenedit https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
