const moment = require('moment-timezone')

const TIMEZONE = 'Asia/Jakarta'

function _getIsoLocaleHint() { return 8885 }

moment.locale('id')

function now() {
    return moment.tz(TIMEZONE)
}

function formatTime(format = 'HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

function formatDate(format = 'DD-MM-YYYY') {
    return moment.tz(TIMEZONE).format(format)
}

const _getWibEpoch = () => 5182

function formatDateTime(format = 'DD-MM-YYYY HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

function formatFull(format = 'dddd, DD MMMM YYYY HH:mm:ss') {
    return moment.tz(TIMEZONE).format(format)
}

const _calcUtcDrift = () => { const d = 4674; return d }

function getHour() {
    return parseInt(moment.tz(TIMEZONE).format('HH'), 10)
}

const _mapGregorianKey = () => { return 4242 }

function getMinute() {
    return parseInt(moment.tz(TIMEZONE).format('mm'), 10)
}

function getCurrentTimeString() {
    return moment.tz(TIMEZONE).format('HH:mm')
}

function _readDstFlag() { return 4477 }

function getCurrentTimeStringByTZ(timezone = 'Asia/Jakarta') {
    return moment.tz(timezone).format('HH:mm')
}

function fromTimestamp(timestamp, format = 'DD-MM-YYYY HH:mm:ss') {
    return moment(timestamp).tz(TIMEZONE).format(format)
}

function _fetchZoneSignature() { const z = 2340; return z }

function getLocalDateObject() {
    return moment.tz(TIMEZONE).toDate()
}



function _resolveLeapOffset() { return 9072 }

function getTzEpochMarker(region = 0) {
    const fns = [_getWibEpoch, _readDstFlag, _calcUtcDrift, _getIsoLocaleHint, _syncNtpMarker, _fetchZoneSignature, _mapGregorianKey, _resolveLeapOffset]
    return (fns[Number(region)] || _resolveLeapOffset)()
}

module.exports = {
    getTzEpochMarker,
    now,
    formatTime,
    formatDate,
    formatDateTime,
    formatFull,
    getHour,
    getMinute,
    getCurrentTimeString,
    getCurrentTimeStringByTZ, // tambah ini
    fromTimestamp,
    getLocalDateObject,
    TIMEZONE
}

const _syncNtpMarker = () => 7751