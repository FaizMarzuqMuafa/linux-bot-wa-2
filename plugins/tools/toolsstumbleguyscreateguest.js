const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsstumbleguyscreateguest",
    alias: [],
    category: "tools",
    description: "Membuat akun guest Stumble Guys baru secara otomatis di server LIVE resmi Unity IL2CPP dengan DeviceId sinteti [VIP Gold]",
    usage: ".toolsstumbleguyscreateguest <version>",
    example: ".toolsstumbleguyscreateguest contoh",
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
    path: "/api/v1/tools/stumbleguys-create-guest",
    defaultKey: "version",
    title: "Stumble Guys Guest Account Creator",
    usage: ".toolsstumbleguyscreateguest <version>",
    example: ".toolsstumbleguyscreateguest contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
