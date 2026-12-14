/**
 * paths.js — Centralized Path Resolver for SC Xeryuu
 * Standardized CommonJS path manager as specified in Master Architecture.
 */

const path = require('path')
const Module = require('module')

// Compute project root directory reliably
const ROOT = path.resolve(__dirname, __dirname.endsWith(path.join('assets', 'lib')) ? '../..' : '.')

const PATHS = {
    root: ROOT,
    assets: path.join(ROOT, 'assets'),
    lib: path.join(ROOT, 'assets', 'lib'),
    assetsLib: path.join(ROOT, 'assets', 'lib'),
    media: path.join(ROOT, 'assets', 'media'),
    assetsMedia: path.join(ROOT, 'assets', 'media'),
    store: path.join(ROOT, 'assets', 'store'),
    assetsStore: path.join(ROOT, 'assets', 'store'),
    database: path.join(ROOT, 'database'),
    configJSON: path.join(ROOT, 'database', 'config.json'),
    islandJSON: path.join(ROOT, 'database', 'island.json'),
    licenseJSON: path.join(ROOT, 'database', 'license.json'),
    survivalUserJSON: path.join(ROOT, 'database', 'survival_user.json'),
    data: path.join(ROOT, 'data'),
    dataDatabase: path.join(ROOT, 'data', 'database'),
    localDatabase: path.join(ROOT, 'data', 'database'),
    plugins: path.join(ROOT, 'plugins'),
    session: path.join(ROOT, 'session'),
    docs: path.join(ROOT, 'docs')
}

// Global exposure
global.__PATHS = PATHS

// Universal module resolution hook for backward compatibility
if (!global.__PATH_REDIRECT_INSTALLED) {
    global.__PATH_REDIRECT_INSTALLED = true
    const originalResolve = Module._resolveFilename
    Module._resolveFilename = function (request, parent, isMain, options) {
        try {
            return originalResolve.call(this, request, parent, isMain, options)
        } catch (err) {
            if (err.code === 'MODULE_NOT_FOUND') {
                let redirected = null
                if (request.includes('/lib/') && !request.includes('/assets/lib/')) {
                    redirected = request.replace(/(\.\.\/|\.\/)*lib\//, (m) => m.replace('lib/', 'assets/lib/'))
                } else if (request.includes('/store/') && !request.includes('/assets/store/')) {
                    redirected = request.replace(/(\.\.\/|\.\/)*store\//, (m) => m.replace('store/', 'assets/store/'))
                } else if (request.includes('/media/') && !request.includes('/assets/media/')) {
                    redirected = request.replace(/(\.\.\/|\.\/)*media\//, (m) => m.replace('media/', 'assets/media/'))
                } else if (/^(\.\.\/|\.\/)+config(\.js)?$/.test(request)) {
                    redirected = path.join(ROOT, 'config.js')
                } else if (/^(\.\.\/|\.\/)+(database\/)?config\.json$/.test(request)) {
                    redirected = PATHS.configJSON
                }
                if (redirected) {
                    try {
                        return originalResolve.call(this, redirected, parent, isMain, options)
                    } catch (e2) {
                        if (require('fs').existsSync(redirected)) return redirected
                    }
                }
            }
            throw err
        }
    }
}

module.exports = PATHS
