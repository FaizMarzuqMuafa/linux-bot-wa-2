const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "tempmailcreate",
    alias: [],
    category: "tools",
    description: "Membuat alamat email sementara secara instan lengkap dengan token akses JWT, alamat email aktif, dan sandi aku",
    usage: ".tempmailcreate <username> [domain=... password=...]",
    example: ".tempmailcreate contoh",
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
    path: "/api/v1/tempmail/create",
    defaultKey: "username",
    title: "Buat Email Sementara (Generate Temp Mail)",
    usage: ".tempmailcreate <username> [domain=... password=...]",
    example: ".tempmailcreate contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
