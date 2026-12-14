module.exports = require('../../../lib/xeryuuModules').plugin("group/pinchat", {
  "name": "pinchat",
  "command": [
    "pinchat",
    "pinmsg",
    "pinpesan"
  ],
  "category": "group",
  "desc": "Pin pesan penting di grup",
  "usage": ".pinchat (reply pesan)",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
