module.exports = require('../../../lib/xeryuuModules').plugin("fun/coba", {
  "name": "coba",
  "command": [
    "coba",
    "try"
  ],
  "category": "fun",
  "desc": "Coba tanyakan sesuatu ke bot",
  "usage": ".coba <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
