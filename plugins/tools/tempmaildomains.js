const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "tempmaildomains",
    alias: [],
    category: "tools",
    description: "Melihat daftar nama domain email sementara yang sedang aktif dan dapat digunakan saat generate alamat email ba",
    usage: ".tempmaildomains",
    example: ".tempmaildomains",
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
    path: "/api/v1/tempmail/domains",
    defaultKey: null,
    title: "Daftar Domain Temp Mail Aktif",
    usage: ".tempmaildomains",
    example: ".tempmaildomains"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
