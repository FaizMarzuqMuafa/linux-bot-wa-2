module.exports = require('../../../lib/xeryuuModules').plugin("owner/listsewa", {
  "name": "listsewa",
  "command": [
    "listsewa",
    "sewalist",
    "daftarsewa"
  ],
  "category": "owner",
  "desc": "Lihat daftar grup yang terdaftar sewa",
  "usage": ".listsewa",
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
