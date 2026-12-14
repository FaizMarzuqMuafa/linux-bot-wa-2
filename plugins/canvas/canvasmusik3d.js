const { runVamx } = require('../../src/lib/vamxRunner')

const pluginConfig = {
    name: "canvasmusik3d",
    alias: [],
    category: "canvas",
    description: "Membuat poster musik 3D floating Spotify player bergaya Auralys APK (Poster Lagu) atau classic beresolusi 1080",
    usage: ".canvasmusik3d <style> [song=... song1=... song2=...]",
    example: ".canvasmusik3d contoh",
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
    path: "/api/v1/canvas/musik3d",
    defaultKey: "style",
    title: "3D Floating Music Player Canvas",
    usage: ".canvasmusik3d <style> [song=... song1=... song2=...]",
    example: ".canvasmusik3d contoh"
}

async function handler(m, { sock }) {
    return runVamx(m, sock, OPTS)
}

module.exports = {
    config: pluginConfig,
    handler
}
