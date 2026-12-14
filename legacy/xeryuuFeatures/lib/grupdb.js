/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const DB = require('./jsondb')('grupset')
const get = (chat) => (DB.data[chat] = DB.data[chat] || {})
const all = () => DB.data
const save = () => DB.save()
module.exports = { get, all, save }
