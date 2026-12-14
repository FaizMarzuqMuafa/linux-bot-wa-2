const groupTimer = require('../../src/lib/groupTimer.js');

const pluginConfig = {
    name: 'opentime',
    alias: ['bukatime', 'opengrouptime', 'bukagrouptime'],
    category: 'group',
    description: 'Membuka grup otomatis setelah waktu tertentu',
    usage: '.opentime <waktu> | .opentime cancel',
    example: '.opentime 1m',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
    isAdmin: true,
    isBotAdmin: true
};

async function handler(m, ctx) {
    return groupTimer.runCommand('open', m, ctx);
}

module.exports = {
    config: pluginConfig,
    handler
};