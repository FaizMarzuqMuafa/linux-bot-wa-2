module.exports = require('../../../lib/xeryuuModules').plugin("group/totag", {
  "name": "totag",
  "command": [
    "totag",
    "tagall2",
    "mentionall"
  ],
  "category": "group",
  "desc": "Tag semua member dengan reply pesan",
  "usage": ".totag (reply pesan)",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 30,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
