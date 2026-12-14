'use strict'

const { getUser, save } = require('./db')

function lack(sender, cost, isOwner) {
  if (isOwner || !cost || require('./ztowner').isPremium(sender)) return null
  const u = getUser(sender)
  return u.limit >= cost ? null : `Limit kamu tidak cukup (butuh ${cost}, sisa ${u.limit}). Beli limit dengan ${global.prefix || '.'}buylimit.`
}

function spend(sender, cost, isOwner) {
  if (isOwner || !cost || require('./ztowner').isPremium(sender)) return
  const u = getUser(sender)
  u.limit = Math.max(0, u.limit - cost)
  save()
}

module.exports = { lack, spend }
