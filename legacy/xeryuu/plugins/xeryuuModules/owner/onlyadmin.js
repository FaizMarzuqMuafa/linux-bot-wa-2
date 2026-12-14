module.exports = require('../../../lib/xeryuuModules').plugin("owner/onlyadmin", {
  "name": "onlyadmin",
  "command": [
    "onlyadmin",
    "selfadmin",
    "publicadmin",
    "adminonly"
  ],
  "category": "owner",
  "desc": "Hanya admin grup yang bisa akses command bot",
  "usage": ".onlyadmin on/off",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
