const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsbilibili",
    alias: [],
    category: "tools",
    description: "Mengakses BiliBili Internasional (api.bilibili.tv): pencarian video/anime/creator, saran pencarian, detail vid",
    usage: ".toolsbilibili <action> [q=... id=... type=...]",
    example: ".toolsbilibili contoh",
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
    path: "/api/v1/tools/bilibili",
    defaultKey: "action",
    title: "BiliBili Intl (Search, Video, Stream, Anime, Comments)",
    usage: ".toolsbilibili <action> [q=... id=... type=...]",
    example: ".toolsbilibili contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
