module.exports = require('../../../lib/xeryuuModules').plugin("group/mute", {
  "name": "mute",
  "command": [
    "mute",
    "bisukan"
  ],
  "category": "group",
  "desc": "Bisukan seluruh grup (hanya admin yang bisa kirim pesan)",
  "usage": ".mute",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
