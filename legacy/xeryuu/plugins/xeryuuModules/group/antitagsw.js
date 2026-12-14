module.exports = require('../../../lib/xeryuuModules').plugin("group/antitagsw", {
  "name": "antitagsw",
  "command": [
    "antitagsw",
    "antitag",
    "antistatustag"
  ],
  "category": "group",
  "desc": "Mengaktifkan/menonaktifkan anti tag status di grup",
  "usage": ".antitagsw <on/off>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
