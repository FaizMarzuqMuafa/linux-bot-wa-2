module.exports = require('../../../lib/xeryuuModules').plugin("tools/hd", {
  "name": "remini",
  "command": [
    "remini",
    "hd",
    "enhance",
    "upscale"
  ],
  "category": "tools",
  "desc": "Enhance gambar jadi HD",
  "usage": ".remini (reply gambar)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
