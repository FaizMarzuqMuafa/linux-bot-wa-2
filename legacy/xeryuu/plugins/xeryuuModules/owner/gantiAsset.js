module.exports = require('../../../lib/xeryuuModules').plugin("owner/ganti-asset", {
  "name": "ganti-asset",
  "command": [
    "ganti-asset",
    "gantiasset",
    "setasset"
  ],
  "category": "owner",
  "desc": "All-in-one tools untuk ganti asset secara interaktif",
  "usage": ".ganti-asset (reply media)",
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
