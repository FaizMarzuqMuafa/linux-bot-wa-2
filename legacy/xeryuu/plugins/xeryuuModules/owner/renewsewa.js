module.exports = require('../../../lib/xeryuuModules').plugin("owner/renewsewa", {
  "name": "renewsewa",
  "command": [
    "renewsewa",
    "perpanjangsewa",
    "extendsewa"
  ],
  "category": "owner",
  "desc": "Perpanjang durasi sewa grup",
  "usage": ".renewsewa <link/id grup> <durasi>",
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
