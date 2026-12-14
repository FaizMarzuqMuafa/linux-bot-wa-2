const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsdecodejs",
    alias: [],
    category: "tools",
    description: "Dekode dan bersihkan kode JavaScript terenkripsi (Hex, Base64, Variable Renaming, String Obfuscation) menjadi ",
    usage: ".toolsdecodejs <code>",
    example: ".toolsdecodejs contoh",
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
    path: "/api/v1/tools/decode-js",
    defaultKey: "code",
    title: "JavaScript Deobfuscator & Beautifier",
    usage: ".toolsdecodejs <code>",
    example: ".toolsdecodejs contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
