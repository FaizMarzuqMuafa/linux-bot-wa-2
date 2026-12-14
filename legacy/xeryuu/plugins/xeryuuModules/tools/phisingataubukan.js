module.exports = require('../../../lib/xeryuuModules').plugin("tools/phisingataubukan", {
  "name": "phisingataubukan",
  "command": [
    "phisingataubukan",
    "cekphising",
    "checkphishing",
    "webphishing"
  ],
  "category": "tools",
  "desc": "Cek apakah sebuah link URL merupakan web phising/berbahaya atau aman.",
  "usage": ".phisingataubukan <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
