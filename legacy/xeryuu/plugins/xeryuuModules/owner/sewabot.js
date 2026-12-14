module.exports = require('../../../lib/xeryuuModules').plugin("owner/sewabot", {
  "name": "sewabot",
  "command": [
    "sewabot",
    "sewa"
  ],
  "category": "owner",
  "desc": "Toggle dan kelola sistem sewa bot",
  "usage": ".sewabot <on/off/leave/status>",
  "owner": true,
  "group": false,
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
