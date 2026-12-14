const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkstumbleguys",
    alias: [],
    category: "stalker",
    description: "Stalking profil dan statistik lengkap akun pemain Stumble Guys secara realtime via username maupun User ID num",
    usage: ".stalkstumbleguys <username> [userId=...]",
    example: ".stalkstumbleguys contoh",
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
    path: "/api/v1/stalk/stumbleguys",
    defaultKey: "username",
    title: "Stumble Guys Player Stalker",
    usage: ".stalkstumbleguys <username> [userId=...]",
    example: ".stalkstumbleguys contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
