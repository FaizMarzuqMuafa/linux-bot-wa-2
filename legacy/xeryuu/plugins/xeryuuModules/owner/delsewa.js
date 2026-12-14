module.exports = require('../../../lib/xeryuuModules').plugin("owner/delsewa", {
  "name": "delsewa",
  "command": [
    "delsewa",
    "sewadel",
    "hapussewa",
    "removesewa"
  ],
  "category": "owner",
  "desc": "Hapus grup dari whitelist sewa",
  "usage": ".delsewa <link/id grup>",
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
