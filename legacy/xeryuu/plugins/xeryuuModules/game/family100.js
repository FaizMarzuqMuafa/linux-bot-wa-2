module.exports = require('../../../lib/xeryuuModules').plugin("game/family100", {
  "name": "family100",
  "command": [
    "family100",
    "f100",
    "survei"
  ],
  "category": "game",
  "desc": "Survey says! Tebak jawaban teratas survei",
  "usage": ".family100",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
