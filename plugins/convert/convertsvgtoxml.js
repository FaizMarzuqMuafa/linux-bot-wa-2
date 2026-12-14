const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertsvgtoxml",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Svg To Xml (/api/v1/convert/svg-to-xml).",
    usage: ".convertsvgtoxml <svg> [url=... raw=... output=...]",
    example: ".convertsvgtoxml contoh",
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
    path: "/api/v1/convert/svg-to-xml",
    defaultKey: "svg",
    title: "Convert - Svg To Xml",
    usage: ".convertsvgtoxml <svg> [url=... raw=... output=...]",
    example: ".convertsvgtoxml contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
