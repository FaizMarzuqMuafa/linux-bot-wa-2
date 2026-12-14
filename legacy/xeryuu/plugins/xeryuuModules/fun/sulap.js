module.exports = require('../../../lib/xeryuuModules').plugin("fun/sulap", {
  "name": "sulap",
  "command": [
    "sulap",
    "magic",
    "magictrick"
  ],
  "category": "fun",
  "desc": "Pertunjukan sulap - kick member secara dramatis",
  "usage": ".sulap",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
