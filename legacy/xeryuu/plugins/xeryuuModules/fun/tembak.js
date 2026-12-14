module.exports = require('../../../lib/xeryuuModules').plugin("fun/tembak", {
  "name": "tembak",
  "command": [
    "tembak",
    "nembak",
    "propose"
  ],
  "category": "fun",
  "desc": "Menembak seseorang untuk pacaran",
  "usage": ".tembak @tag",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
