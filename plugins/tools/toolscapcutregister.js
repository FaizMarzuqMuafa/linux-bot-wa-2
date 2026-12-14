const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolscapcutregister",
    alias: [],
    category: "tools",
    description: "Membuat akun CapCut baru secara otomatis menggunakan email sementara (api.mail.tm), mengambil kode OTP verifik",
    usage: ".toolscapcutregister <password> [region=... prefix=...]",
    example: ".toolscapcutregister contoh",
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
    path: "/api/v1/tools/capcut-register",
    defaultKey: "password",
    title: "CapCut Auto Register",
    usage: ".toolscapcutregister <password> [region=... prefix=...]",
    example: ".toolscapcutregister contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
