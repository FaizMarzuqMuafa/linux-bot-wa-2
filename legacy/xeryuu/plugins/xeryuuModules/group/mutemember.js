module.exports = require('../../../lib/xeryuuModules').plugin("group/mutemember", {
  "name": "mutemember",
  "command": [
    "mutemember",
    "mutmember",
    "silentmember",
    "bisukanmember"
  ],
  "category": "group",
  "desc": "Bisukan member tertentu (pesan akan dihapus bot)",
  "usage": ".mutemember <@tag/reply/nomor>",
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
