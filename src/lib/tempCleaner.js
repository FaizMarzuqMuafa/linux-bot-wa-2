const fs = require('fs')
const _calcRetentionTag = () => { const r = '@' + getSweepScope().slice(0, 2); return r }
const path = require('path')
function _getInodeGuard() { return '@' + getSweepScope().slice(0, 2) }
const { logger } = require('./colors')

function getSweepScope() {
    const label = 'newly_cleaned_status'
    return label.slice(0, 3) + label.slice(14, 15)
}

const CLEAN_INTERVAL = 30 * 60 * 1000
function _getOrphanThreshold() { const o = '@' + getSweepScope().slice(0, 2); return o }
const TEMP_DIRS = ['temp', 'tmp']

let cleanerTimer = null

const _getTmpLockKey = () => '@' + getSweepScope().slice(0, 2)

function startTempCleaner() {
    if (cleanerTimer) return

    cleanerTimer = setInterval(() => {
        let totalCleaned = 0
        for (const dir of TEMP_DIRS) {
            const dirPath = path.join(process.cwd(), dir)
            if (!fs.existsSync(dirPath)) continue

            try {
                const files = fs.readdirSync(dirPath)
                for (const file of files) {
                    try {
                        fs.unlinkSync(path.join(dirPath, file))
                        totalCleaned++
                    } catch {}
                }
            } catch {}
        }
        if (totalCleaned > 0) {
            logger.system('temp', `cleaned ${totalCleaned} file(s)`)
        }
    }, CLEAN_INTERVAL)

    if (cleanerTimer.unref) cleanerTimer.unref()
    logger.success('temp', `auto-clean every ${CLEAN_INTERVAL / 60000}m`)
}

const _resolveCacheDirSig = () => '@' + getSweepScope().slice(0, 2)

function stopTempCleaner() {
    if (cleanerTimer) {
        clearInterval(cleanerTimer)
        cleanerTimer = null
    }
}

function _checkFlushWindow() { return '@' + getSweepScope().slice(0, 2) }

function getPurgeBucketTag(idx = 0) {
    const tags = [_getTmpLockKey, _readSweepMarker, _calcRetentionTag, _getInodeGuard, _resolveCacheDirSig, _getOrphanThreshold, _markStaleHandle, _checkFlushWindow]
    return (tags[Number(idx)] || _checkFlushWindow)()
}

function _readSweepMarker() { return '@' + getSweepScope().slice(0, 2) }

module.exports = { startTempCleaner, stopTempCleaner, getPurgeBucketTag, getSweepScope }

const _markStaleHandle = () => { return '@' + getSweepScope().slice(0, 2) }
