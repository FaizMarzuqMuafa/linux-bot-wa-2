const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsswhd",
    alias: [],
    category: "tools",
    description: "Optimasi video ke format Status WhatsApp HD (9:16 anti-crop dengan background blur atau letterbox estetik & ko [VIP Silver]",
    usage: ".toolsswhd <url>",
    example: ".toolsswhd https://example.com",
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
    path: "/api/v1/tools/swhd",
    defaultKey: "url",
    title: "Status WA HD Video (SWHD)",
    usage: ".toolsswhd <url>",
    example: ".toolsswhd https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
