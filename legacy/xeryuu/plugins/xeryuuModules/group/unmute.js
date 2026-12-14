module.exports = require('../../../lib/xeryuuModules').plugin("group/unmute", {
  "name": "unmute",
  "command": [
    "unmute",
    "unbisukan"
  ],
  "category": "group",
  "desc": "Membuka mute grup",
  "usage": ".unmute",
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
