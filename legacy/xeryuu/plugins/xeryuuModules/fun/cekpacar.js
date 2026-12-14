module.exports = require('../../../lib/xeryuuModules').plugin("fun/cekpacar", {
  "name": "cekpacar",
  "command": [
    "cekpacar",
    "pacar",
    "gebetan"
  ],
  "category": "fun",
  "desc": "Cek status hubungan seseorang",
  "usage": ".cekpacar atau .cekpacar @tag",
  "owner": false,
  "group": true,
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
