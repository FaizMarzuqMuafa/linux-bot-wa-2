module.exports = require('../../../lib/zerotwo').plugin("maker/fakecall", {
  "name": "fakecall",
  "command": [
    "fakecall",
    "fc",
    "fakevc"
  ],
  "category": "image",
  "desc": "Fitur fakecall <nama | durasi>",
  "usage": ".fakecall <nama | durasi>",
  "limit": true
})
