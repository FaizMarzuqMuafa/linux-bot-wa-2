module.exports = require('../../../lib/xeryuuModules').plugin("owner/backupsc", {
  "name": "backupsc",
  "command": [
    "backupsc",
    "backup",
    "backupscript",
    "backupsource"
  ],
  "category": "owner",
  "desc": "Backup script bot dalam bentuk zip",
  "usage": ".backupsc",
  "owner": true,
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
