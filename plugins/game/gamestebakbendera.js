const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "gamestebakbendera",
    alias: [],
    category: "game",
    description: "Permainan tebak bendera dunia berbasis database 254 bendera negara Flagpedia yang tersimpan di CDN VamxAPI. Me",
    usage: ".gamestebakbendera",
    example: ".gamestebakbendera",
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
    path: "/api/v1/games/tebakbendera",
    defaultKey: null,
    title: "Tebak Bendera",
    usage: ".gamestebakbendera",
    example: ".gamestebakbendera"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
