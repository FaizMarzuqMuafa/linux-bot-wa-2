const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertsvgtopng",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Svg To Png (/api/v1/convert/svg-to-png).",
    usage: ".convertsvgtopng <svg> [url=... width=... height=...]",
    example: ".convertsvgtopng contoh",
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
    path: "/api/v1/convert/svg-to-png",
    defaultKey: "svg",
    title: "Convert - Svg To Png",
    usage: ".convertsvgtopng <svg> [url=... width=... height=...]",
    example: ".convertsvgtopng contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
