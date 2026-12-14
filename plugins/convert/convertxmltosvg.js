const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "convertxmltosvg",
    alias: [],
    category: "convert",
    description: "Endpoint Convert - Xml To Svg (/api/v1/convert/xml-to-svg).",
    usage: ".convertxmltosvg <xml> [url=... raw=... output=...]",
    example: ".convertxmltosvg contoh",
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
    path: "/api/v1/convert/xml-to-svg",
    defaultKey: "xml",
    title: "Convert - Xml To Svg",
    usage: ".convertxmltosvg <xml> [url=... raw=... output=...]",
    example: ".convertxmltosvg contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
