module.exports = require('../../../lib/xeryuuModules').plugin("owner/botmode", {
  "name": "botmode",
  "command": [
    "botmode",
    "setmode",
    "mode"
  ],
  "category": "owner",
  "desc": "Mengatur mode bot (md/cpanel/store/pushkontak/all)",
  "usage": ".botmode <mode>",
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
