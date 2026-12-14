module.exports = require('../../../lib/xeryuuModules').plugin("sticker/bratlocal", {
  "name": "bratlocal",
  "command": [
    "bratlocal",
    "bratgojo",
    "bratgojovid",
    "bratvermeil",
    "bratvermeilvid"
  ],
  "category": "canvas",
  "desc": "Bikin brat versi lokal (Gojo & Vermeil)",
  "usage": ".bratgojo <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
