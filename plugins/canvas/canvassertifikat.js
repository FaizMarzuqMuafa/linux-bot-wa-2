const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvassertifikat",
    alias: [],
    category: "canvas",
    description: "Buat gambar sertifikat penghargaan modern bernuansa biru & emas dengan input nama penerima, jenis sertifikat, ",
    usage: ".canvassertifikat <nama>",
    example: ".canvassertifikat contoh",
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
    path: "/api/v1/canvas/sertifikat",
    defaultKey: "nama",
    title: "Sertifikat Penghargaan Generator",
    usage: ".canvassertifikat <nama>",
    example: ".canvassertifikat contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
