const groupTimer = require('../../src/lib/groupTimer.js');

const pluginConfig = {
    name: 'closetime',
    alias: ['tutuptime', 'closegrouptime', 'tutupgrouptime'],
    category: 'group',
    description: 'Menutup grup otomatis setelah waktu tertentu',
    usage: '.closetime <waktu> | .closetime cancel',
    example: '.closetime 1m',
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
    return groupTimer.runCommand('close', m, ctx);
}

module.exports = {
    config: pluginConfig,
    handler
};