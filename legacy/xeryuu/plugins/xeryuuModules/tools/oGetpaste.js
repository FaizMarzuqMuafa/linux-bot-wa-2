module.exports = require('../../../lib/xeryuuModules').plugin("tools/getpaste", {
  "name": "getpaste",
  "command": [
    "getpaste",
    "pastebin",
    "getpb"
  ],
  "category": "tools",
  "desc": "Ambil konten dari Pastebin",
  "usage": ".getpaste <link pastebin>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
