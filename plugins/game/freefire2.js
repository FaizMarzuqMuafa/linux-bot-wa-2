const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "freefire2",
    alias: [],
    category: "game",
    description: "Database Free Fire (FF / Epep) paling lengkap & selalu terupdate. Mencakup 58 karakter lengkap dengan skill ak",
    usage: ".freefire2 <action> [character=... weapon=... pet=...]",
    example: ".freefire2 contoh",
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
    path: "/api/v1/freefire",
    defaultKey: "action",
    title: "Free Fire Database & Wiki (Characters, Weapons, Pets & Meta)",
    usage: ".freefire2 <action> [character=... weapon=... pet=...]",
    example: ".freefire2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
