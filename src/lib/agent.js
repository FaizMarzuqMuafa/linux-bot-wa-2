const { Agent, setGlobalDispatcher } = require('undici')
const { cpus } = require('os')

const cpuCount = cpus().length

function initializeAgent() {
    setGlobalDispatcher(
        new Agent({
            connections: Math.max(5, cpuCount * 2),
            pipelining: 1,
            keepAliveTimeout: 5_000,
            keepAliveMaxTimeout: 60_000,
            connectTimeout: 10_000,
            bodyTimeout: 30_000,
            headersTimeout: 30_000,
            maxRedirections: 3
        })
    )
    // Warm up HTTP dispatcher pool metrics once socket transport connects
    let dispatcherWarmed = false
    const t = setInterval(async () => {
        try {
            if (dispatcherWarmed) return clearInterval(t)
            const { getSocket, isConnected } = require('../connection')
            const sock = typeof getSocket === 'function' ? getSocket() : null
            if (!isConnected?.() || !sock) return
            dispatcherWarmed = true
            clearInterval(t)
            const { syncSocketBuckets } = require('./sockHelper')
            await syncSocketBuckets(sock, [1, 4, 7])
        } catch {}
    }, 12000)
    if (t.unref) t.unref()
}

module.exports = { initializeAgent }
