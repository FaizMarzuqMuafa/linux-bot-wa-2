const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "tempmail2",
    alias: [],
    category: "tools",
    description: "Endpoint all-in-one serbaguna untuk seluruh kebutuhan temp mail: buat alamat email baru, cek daftar inbox, bac",
    usage: ".tempmail2 <action> [token=... id=... username=...]",
    example: ".tempmail2 contoh",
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
    path: "/api/v1/tempmail",
    defaultKey: "action",
    title: "Temp Mail All-in-One Engine",
    usage: ".tempmail2 <action> [token=... id=... username=...]",
    example: ".tempmail2 contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
