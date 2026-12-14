module.exports = require('../../../lib/xeryuuModules').plugin("group/mutegc", {
  "name": "mutegc",
  "command": [
    "mutegc",
    "mutegrup",
    "blockbot",
    "lockbot"
  ],
  "category": "group",
  "desc": "Blokir command bot untuk member, hxeryuu-ai admin/owner yang bisa pakai",
  "usage": ".mutegc",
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
