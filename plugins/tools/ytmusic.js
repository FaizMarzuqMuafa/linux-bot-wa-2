const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "ytmusic",
    alias: [],
    category: "tools",
    description: "YouTube Music Comprehensive Extractor terintegrasi langsung dengan InnerTube WEB_REMIX API. Mendukung Universa",
    usage: ".ytmusic <action> [url=... q=... format=...]",
    example: ".ytmusic contoh",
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
    path: "/api/v1/ytmusic",
    defaultKey: "action",
    title: "YouTube Music Comprehensive Extractor",
    usage: ".ytmusic <action> [url=... q=... format=...]",
    example: ".ytmusic contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
