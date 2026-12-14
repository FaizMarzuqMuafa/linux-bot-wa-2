module.exports = require('../../../lib/xeryuuModules').plugin("owner/public", {
  "name": "public",
  "command": [
    "public",
    "publicmode"
  ],
  "category": "owner",
  "desc": "Mengaktifkan mode public (semua user bisa akses)",
  "usage": ".public",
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
