module.exports = require('../../../lib/xeryuuModules').plugin("tools/ocr", {
  "name": "ocr",
  "command": [
    "ocr",
    "totext",
    "imagetotext",
    "readtext"
  ],
  "category": "tools",
  "desc": "Extract teks dari gambar (Offline/Local)",
  "usage": ".ocr (reply gambar)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
