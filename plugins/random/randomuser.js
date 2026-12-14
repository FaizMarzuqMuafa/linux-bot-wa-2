const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "randomuser",
    alias: [],
    category: "random",
    description: "Generates localized dummy identities (name, gender, email, phone number, city, avatar URL).",
    usage: ".randomuser <gender>",
    example: ".randomuser contoh",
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
    path: "/api/v1/random/user",
    defaultKey: "gender",
    title: "Mock Indonesian Profile",
    usage: ".randomuser <gender>",
    example: ".randomuser contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
