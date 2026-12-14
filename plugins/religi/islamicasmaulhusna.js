const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "islamicasmaulhusna",
    alias: [],
    category: "religi",
    description: "Endpoint Islamic - Asmaulhusna (/api/v1/islamic/asmaulhusna).",
    usage: ".islamicasmaulhusna <nomor> [id=... urutan=...]",
    example: ".islamicasmaulhusna contoh",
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
    path: "/api/v1/islamic/asmaulhusna",
    defaultKey: "nomor",
    title: "Islamic - Asmaulhusna",
    usage: ".islamicasmaulhusna <nomor> [id=... urutan=...]",
    example: ".islamicasmaulhusna contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
