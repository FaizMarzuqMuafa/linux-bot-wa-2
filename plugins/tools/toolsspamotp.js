const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsspamotp",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Spam Otp (/api/v1/tools/spam-otp). [VIP Gold]",
    usage: ".toolsspamotp <target>",
    example: ".toolsspamotp contoh",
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
    path: "/api/v1/tools/spam-otp",
    defaultKey: "target",
    title: "Tools - Spam Otp",
    usage: ".toolsspamotp <target>",
    example: ".toolsspamotp contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
