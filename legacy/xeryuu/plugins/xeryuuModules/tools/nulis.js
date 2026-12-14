module.exports = require('../../../lib/xeryuuModules').plugin("tools/nulis", {
  "name": "nulis",
  "command": [
    "nulis",
    "tulis",
    "write"
  ],
  "category": "tools",
  "desc": "Generate tulisan tangan di kertas",
  "usage": ".nulis <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": [
      "ourin-font",
      "ourin-kertas"
    ]
  }
})
