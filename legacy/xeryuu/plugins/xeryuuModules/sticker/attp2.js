module.exports = require('../../../lib/xeryuuModules').plugin("sticker/attp2", {
  "name": "attp2",
  "command": [
    "attp2"
  ],
  "category": "sticker",
  "desc": "Buat sticker animasi teks",
  "usage": ".attp2 <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
})
