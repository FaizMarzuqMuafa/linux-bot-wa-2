module.exports = require('../../../lib/xeryuuModules').plugin("game/dungeon", {
  "name": "dungeon",
  "command": [
    "dungeon",
    "dg",
    "explore",
    "labirin"
  ],
  "category": "game",
  "desc": "Jelajahi dungeon dan lawan monster secara interaktif",
  "usage": ".dungeon",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
})
