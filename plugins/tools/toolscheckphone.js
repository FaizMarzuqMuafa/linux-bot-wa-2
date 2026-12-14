const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolscheckphone",
    alias: [],
    category: "tools",
    description: "Mengecek nomor telepon seluler Indonesia secara lengkap: mendeteksi provider (Indosat, Telkomsel, XL, Tri, Sma",
    usage: ".toolscheckphone <nomor>",
    example: ".toolscheckphone contoh",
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
    path: "/api/v1/tools/check-phone",
    defaultKey: "nomor",
    title: "Cek Nomor & Paket Aktif (Operator & VIP Reseller)",
    usage: ".toolscheckphone <nomor>",
    example: ".toolscheckphone contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
