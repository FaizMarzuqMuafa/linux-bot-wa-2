module.exports = require('../../../lib/xeryuuModules').plugin("group/setintro", {
  "name": "setintro",
  "command": [
    "setintro",
    "setperkenalan",
    "introset"
  ],
  "category": "group",
  "desc": "Set pesan intro grup (admin only)",
  "usage": ".setintro <pesan>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
