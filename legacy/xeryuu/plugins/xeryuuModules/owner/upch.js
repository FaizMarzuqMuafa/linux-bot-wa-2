module.exports = require('../../../lib/xeryuuModules').plugin("owner/upch", {
  "name": "upch",
  "command": [
    "upch",
    "uploadch",
    "uploadsaluran",
    "uch"
  ],
  "category": "owner",
  "desc": "Upload gambar, audio, video, atau teks ke saluran",
  "usage": ".upch <id saluran> <teks opsional>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
