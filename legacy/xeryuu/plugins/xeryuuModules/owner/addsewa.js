module.exports = require('../../../lib/xeryuuModules').plugin("owner/addsewa", {
  "name": "addsewa",
  "command": [
    "addsewa",
    "sewaadd",
    "tambahsewa"
  ],
  "category": "owner",
  "desc": "Tambah grup ke whitelist sewa + auto join",
  "usage": ".addsewa <link/id grup> <durasi>",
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
