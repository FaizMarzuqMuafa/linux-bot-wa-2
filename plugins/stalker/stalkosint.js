const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "stalkosint",
    alias: [],
    category: "stalker",
    description: "Stalking OSINT mendalam lintas 20+ platform sekaligus (Telegram, GitHub, GitLab, Reddit, YouTube, Steam, Roblo [VIP Gold]",
    usage: ".stalkosint <target>",
    example: ".stalkosint contoh",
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
    path: "/api/v1/stalk/osint",
    defaultKey: "target",
    title: "Deep Multi-Platform OSINT Stalker",
    usage: ".stalkosint <target>",
    example: ".stalkosint contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
