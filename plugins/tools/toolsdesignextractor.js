const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsdesignextractor",
    alias: [],
    category: "tools",
    description: "Mengekstrak design system lengkap dari URL website manapun secara instan tanpa captcha. Menghasilkan color pal",
    usage: ".toolsdesignextractor <url>",
    example: ".toolsdesignextractor https://example.com",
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
    path: "/api/v1/tools/design-extractor",
    defaultKey: "url",
    title: "Website Design System Extractor",
    usage: ".toolsdesignextractor <url>",
    example: ".toolsdesignextractor https://example.com"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
