module.exports = require('../../../lib/xeryuuModules').plugin("sticker/smemevid", {
  "name": "smemevid",
  "command": [
    "smemevid",
    "smemevideo",
    "memevid"
  ],
  "category": "sticker",
  "desc": "Membuat sticker meme dari video",
  "usage": ".smemevid <top>|<bottom>",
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
