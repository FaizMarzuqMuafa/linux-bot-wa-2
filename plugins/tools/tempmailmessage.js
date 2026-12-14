const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "tempmailmessage",
    alias: [],
    category: "tools",
    description: "Membaca isi lengkap pesan email tertentu termasuk body teks biasa, format kaya HTML, detail pengirim & penerim",
    usage: ".tempmailmessage <id> [token=...]",
    example: ".tempmailmessage contoh",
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
    path: "/api/v1/tempmail/message",
    defaultKey: "id",
    title: "Baca Detail Pesan (Temp Mail Message Detail)",
    usage: ".tempmailmessage <id> [token=...]",
    example: ".tempmailmessage contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
