const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsaicodeconverter",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - いつき～なかの✨ Code Converter (/api/v1/tools/ai-code-converter).",
    usage: ".toolsaicodeconverter <endpoint> [targetFramework=...]",
    example: ".toolsaicodeconverter contoh",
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
    path: "/api/v1/tools/ai-code-converter",
    defaultKey: "endpoint",
    title: "Tools - いつき～なかの✨ Code Converter",
    usage: ".toolsaicodeconverter <endpoint> [targetFramework=...]",
    example: ".toolsaicodeconverter contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
