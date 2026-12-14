module.exports = require('../../../lib/xeryuuModules').plugin("owner/q", {
  "name": "q",
  "command": [
    "q",
    "quoted",
    "inspect"
  ],
  "category": "tools",
  "desc": "Ambil JSON message dari pesan yang direply",
  "usage": ".q (reply pesan)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
