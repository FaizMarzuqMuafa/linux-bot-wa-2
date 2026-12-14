module.exports = require('../../../lib/xeryuuModules').plugin("owner/payment", {
  "name": "payment",
  "command": [
    "payment",
    "pay",
    "qris"
  ],
  "category": "owner",
  "desc": "Menampilkan info payment",
  "usage": ".payment",
  "owner": false,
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
