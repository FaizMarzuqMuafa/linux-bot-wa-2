'use strict'
const st = require('./jstore').open('ownerx', { banchat: [], anticall: false, autoread: false, autotyping: false, callBlock: false })
module.exports = st
