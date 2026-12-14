module.exports = require('../../../lib/xeryuuModules').plugin("owner/self", {
  "name": "self",
  "command": [
    "self",
    "selfmode",
    "private-mode"
  ],
  "category": "owner",
  "desc": "Mengaktifkan mode self (hanya owner & bot yang bisa akses)",
  "usage": ".self",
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
