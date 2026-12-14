const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsbandingkanhp",
    alias: [],
    category: "tools",
    description: "Endpoint Tools - Bandingkan Hp (/api/v1/tools/bandingkan-hp).",
    usage: ".toolsbandingkanhp <hp1> [phone1=... q1=... hp2=...]",
    example: ".toolsbandingkanhp contoh",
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
    path: "/api/v1/tools/bandingkan-hp",
    defaultKey: "hp1",
    title: "Tools - Bandingkan Hp",
    usage: ".toolsbandingkanhp <hp1> [phone1=... q1=... hp2=...]",
    example: ".toolsbandingkanhp contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
