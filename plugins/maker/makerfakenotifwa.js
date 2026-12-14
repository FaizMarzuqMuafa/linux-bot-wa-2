const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "makerfakenotifwa",
    alias: [],
    category: "maker",
    description: "Endpoint Maker - Fakenotifwa (/api/maker/fakenotifwa).",
    usage: ".makerfakenotifwa <username> [nama=... chat=... pesan=...]",
    example: ".makerfakenotifwa contoh",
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
    path: "/api/maker/fakenotifwa",
    defaultKey: "username",
    title: "Maker - Fakenotifwa",
    usage: ".makerfakenotifwa <username> [nama=... chat=... pesan=...]",
    example: ".makerfakenotifwa contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
