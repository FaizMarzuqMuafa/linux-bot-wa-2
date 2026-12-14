const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "searchwallpaper",
    alias: [],
    category: "search",
    description: "Searches high-definition wallpapers by keyword tags and resolution.",
    usage: ".searchwallpaper <q>",
    example: ".searchwallpaper contoh",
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
    path: "/api/v1/search/wallpaper",
    defaultKey: "q",
    title: "Search HD Wallpapers",
    usage: ".searchwallpaper <q>",
    example: ".searchwallpaper contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
