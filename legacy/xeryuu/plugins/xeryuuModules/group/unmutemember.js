module.exports = require('../../../lib/xeryuuModules').plugin("group/unmutemember", {
  "name": "unmutemember",
  "command": [
    "unmutemember",
    "unmutmember",
    "unsilentmember",
    "unbisukanmember",
    "listmutemember",
    "listmute"
  ],
  "category": "group",
  "desc": "Membuka mute member tertentu",
  "usage": ".unmutemember <@tag/reply/nomor>",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
