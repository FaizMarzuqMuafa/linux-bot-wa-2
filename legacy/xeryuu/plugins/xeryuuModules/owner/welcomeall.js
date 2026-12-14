module.exports = require('../../../lib/xeryuuModules').plugin("owner/welcomeall", {
  "name": "welcomeall",
  "command": [
    "welcomeall",
    "wcall",
    "globalwelcome"
  ],
  "category": "owner",
  "desc": "Aktifkan/nonaktifkan welcome di semua grup",
  "usage": ".welcomeall <on/off>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
