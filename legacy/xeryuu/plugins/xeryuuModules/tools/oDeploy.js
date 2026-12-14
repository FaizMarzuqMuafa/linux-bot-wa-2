module.exports = require('../../../lib/xeryuuModules').plugin("tools/deploy", {
  "name": "deploy",
  "command": [
    "deploy",
    "vercel"
  ],
  "category": "owner",
  "desc": "Deploy HTML atau file ZIP ke Vercel",
  "usage": ".deploy <namawebsite>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
