const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkgetcontact",
    alias: [],
    category: "stalker",
    description: "Endpoint Stalk - Getcontact (/api/v1/stalk/getcontact). [VIP Silver]",
    usage: ".stalkgetcontact <action> [phone=... number=... q=...]",
    example: ".stalkgetcontact contoh",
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
    path: "/api/v1/stalk/getcontact",
    defaultKey: "action",
    title: "Stalk - Getcontact",
    usage: ".stalkgetcontact <action> [phone=... number=... q=...]",
    example: ".stalkgetcontact contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
