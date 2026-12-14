module.exports = require('../../../lib/xeryuuModules').plugin("group/resetintro", {
  "name": "resetintro",
  "command": [
    "resetintro",
    "introdel",
    "delintro",
    "deleteintro"
  ],
  "category": "group",
  "desc": "Reset intro grup ke default (admin only)",
  "usage": ".resetintro",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
