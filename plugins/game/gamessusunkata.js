const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamessusunkata",
    alias: [],
    category: "game",
    description: "Permainan tebak susun kata (anagram) edukatif berbasis database 600+ kosakata bahasa Indonesia KBBI yang tersi",
    usage: ".gamessusunkata",
    example: ".gamessusunkata",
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
    path: "/api/v1/games/susunkata",
    defaultKey: null,
    title: "Susun Kata",
    usage: ".gamessusunkata",
    example: ".gamessusunkata"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
