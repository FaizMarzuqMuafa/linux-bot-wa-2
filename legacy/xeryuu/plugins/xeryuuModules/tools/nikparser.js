module.exports = require('../../../lib/xeryuuModules').plugin("tools/nikparser", {
  "name": "nikparser",
  "command": [
    "nikparser",
    "nik",
    "ceknik"
  ],
  "category": "tools",
  "desc": "Parse dan validasi NIK KTP",
  "usage": ".nikparser <16 digit NIK>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [
      "obscura"
    ],
    "scrapers": [],
    "assets": []
  }
})
