const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolslacakpaket",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Lacak Paket (/api/v1/tools/lacak-paket).",
    usage: ".toolslacakpaket <resi> [noresi=... q=... tracking=...]",
    example: ".toolslacakpaket contoh",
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
    path: "/api/v1/tools/lacak-paket",
    defaultKey: "resi",
    title: "Tools - Lacak Paket",
    usage: ".toolslacakpaket <resi> [noresi=... q=... tracking=...]",
    example: ".toolslacakpaket contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
