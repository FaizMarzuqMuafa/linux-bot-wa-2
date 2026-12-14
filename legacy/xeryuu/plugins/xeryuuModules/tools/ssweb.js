module.exports = require('../../../lib/xeryuuModules').plugin("tools/ssweb", {
  "name": "ssweb",
  "command": [
    "ssweb",
    "screenshot",
    "ss",
    "webss"
  ],
  "category": "tools",
  "desc": "Screenshot website",
  "usage": ".ssweb <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
