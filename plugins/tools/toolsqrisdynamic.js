const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsqrisdynamic",
    alias: [],
    category: "tools",
    description: "Konversi string QRIS statis menjadi QRIS dinamis dengan nominal + fee otomatis (rupiah/persen) beserta gambar  [VIP Silver]",
    usage: ".toolsqrisdynamic <qris> [amount=... fee_type=... fee_value=...]",
    example: ".toolsqrisdynamic contoh",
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
    path: "/api/v1/tools/qris-dynamic",
    defaultKey: "qris",
    title: "QRIS Dynamic Generator & Decoder",
    usage: ".toolsqrisdynamic <qris> [amount=... fee_type=... fee_value=...]",
    example: ".toolsqrisdynamic contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
