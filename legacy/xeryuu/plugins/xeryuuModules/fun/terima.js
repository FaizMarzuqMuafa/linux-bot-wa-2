module.exports = require('../../../lib/xeryuuModules').plugin("fun/terima", {
  "name": "terima",
  "command": [
    "terima",
    "accept",
    "yes"
  ],
  "category": "fun",
  "desc": "Menerima tembakan dari seseorang",
  "usage": ".terima @tag",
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
