/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
module.exports = require('../../lib/morigrab').plugin({
  name: 'redditdl', alias: ['reddit', 'rddt'],
  platform: 'reddit', label: 'Reddit',
  example: 'https://www.reddit.com/r/example/comments/xxxx/title/',
  desc: 'Unduh video & media Reddit (via scraper Mori)',
})
