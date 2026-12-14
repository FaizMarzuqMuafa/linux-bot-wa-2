const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "toolsaliyun",
    alias: [],
    category: "tools",
    description: "Bypass Alibaba Cloud / Aliyun Captcha 2.0 menggunakan Scene ID dan Prefix. [VIP Gold]",
    usage: ".toolsaliyun <sceneId> [prefix=... region=... timeout=...]",
    example: ".toolsaliyun contoh",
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
    path: "/api/v1/tools/aliyun",
    defaultKey: "sceneId",
    title: "Bypass Aliyun Captcha 2.0",
    usage: ".toolsaliyun <sceneId> [prefix=... region=... timeout=...]",
    example: ".toolsaliyun contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
