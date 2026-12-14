module.exports = require('../../../lib/xeryuuModules').plugin("tools/musikapaini", {
  "name": "musikapaini",
  "command": [
    "musikapaini",
    "whatmusic",
    "shazam",
    "recognizemusic",
    "mai"
  ],
  "category": "tools",
  "desc": "Identifikasi lagu dari audio",
  "usage": ".musikapaini (reply audio)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 20,
  "energi": 2,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
})
