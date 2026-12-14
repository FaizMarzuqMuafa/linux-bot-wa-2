module.exports = require('../../../lib/xeryuuModules').plugin("fun/tolak", {
  "name": "tolak",
  "command": [
    "tolak",
    "reject",
    "no",
    "gaktau"
  ],
  "category": "fun",
  "desc": "Menolak tembakan dari seseorang",
  "usage": ".tolak @tag",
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
