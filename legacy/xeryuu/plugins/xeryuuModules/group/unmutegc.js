module.exports = require('../../../lib/xeryuuModules').plugin("group/unmutegc", {
  "name": "unmutegc",
  "command": [
    "unmutegc",
    "unmutegrup",
    "unmutebot",
    "unblockbot",
    "unlockbot"
  ],
  "category": "group",
  "desc": "Buka blokir command bot untuk member di grup",
  "usage": ".unmutegc",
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
