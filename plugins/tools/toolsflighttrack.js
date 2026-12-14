const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsflighttrack",
    alias: [],
    category: "tools",
    description: "Lacak rute penerbangan (maskapai, bandara asal & tujuan) beserta posisi koordinat, ketinggian, dan kecepatan p",
    usage: ".toolsflighttrack <flight>",
    example: ".toolsflighttrack contoh",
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
    path: "/api/v1/tools/flight-track",
    defaultKey: "flight",
    title: "Flight Tracker & Live Telemetry",
    usage: ".toolsflighttrack <flight>",
    example: ".toolsflighttrack contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
