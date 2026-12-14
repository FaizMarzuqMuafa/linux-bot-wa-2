module.exports = require('../../../lib/xeryuuModules').plugin("sticker/attp", {
  "name": "attp",
  "command": [
    "attp",
    "attp2",
    "attp3"
  ],
  "category": "sticker",
  "desc": "Membuat sticker animated text",
  "usage": ".attp <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
})
