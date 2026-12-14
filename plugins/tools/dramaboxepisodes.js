const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "dramaboxepisodes",
    alias: [],
    category: "tools",
    description: "Dapatkan direct video stream MP4 720p dan HLS M3U8 resmi CloudFront untuk episode drama.",
    usage: ".dramaboxepisodes <bookId>",
    example: ".dramaboxepisodes contoh",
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
    path: "/api/v1/dramabox/episodes",
    defaultKey: "bookId",
    title: "DramaBox Episodes Stream",
    usage: ".dramaboxepisodes <bookId>",
    example: ".dramaboxepisodes contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
