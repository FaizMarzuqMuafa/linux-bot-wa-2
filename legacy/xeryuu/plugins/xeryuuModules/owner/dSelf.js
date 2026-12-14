module.exports = require('../../../lib/xeryuuModules').plugin("owner/self", {
  "name": "self2",
  "command": [
    "self2"
  ],
  "category": "owner",
  "desc": "Mengaktifkan mode self (hanya owner & bot yang bisa akses)",
  "usage": ".self2",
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
