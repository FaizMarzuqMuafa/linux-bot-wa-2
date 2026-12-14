/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto')
const axios = require('axios')

const ROLE_FILE = path.join(__dirname, 'database', 'panelrole.json')
const ROLES = ['reseller', 'admin', 'pt', 'owner']
const ROLE_LABEL = { reseller: 'Reseller Panel', admin: 'Admin Panel', pt: 'PT Panel', owner: 'Owner Panel' }
const RANK = { reseller: 1, admin: 2, pt: 3, owner: 4, bot: 5 }

const num = (j) => String(j || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '')
const pn = (j) => num(j) + '@s.whatsapp.net'
function readRoles() {
  let o = {}; try { o = JSON.parse(fs.readFileSync(ROLE_FILE, 'utf8')) } catch {}
  for (const r of ROLES) if (!Array.isArray(o[r])) o[r] = []
  return o
}
function writeRoles(o) {
  try { fs.mkdirSync(path.dirname(ROLE_FILE), { recursive: true }); fs.writeFileSync(ROLE_FILE, JSON.stringify(o, null, 2)) } catch (e) { console.log('[panel] gagal simpan role:', e.message) }
}
function roleOf(jid, isCreator) {
  if (isCreator) return 'bot'
  const o = readRoles(), n = num(jid)
  for (const r of [...ROLES].reverse()) if (o[r].some(x => num(x) === n)) return r
  return null
}
const rankOf = (role) => RANK[role] || 0
const roleName = (role) => role === 'bot' ? 'Owner Bot' : (ROLE_LABEL[role] || 'Pengguna')
function addRole(role, jid) { const o = readRoles(), n = num(jid); if (o[role].some(x => num(x) === n)) return false; o[role].push(pn(jid)); writeRoles(o); return true }
function delRole(role, jid) { const o = readRoles(), n = num(jid), before = o[role].length; o[role] = o[role].filter(x => num(x) !== n); writeRoles(o); return o[role].length !== before }
const listRole = (role) => readRoles()[role] || []

const P = () => global.panel || {}
const bad = (v) => !v || /^ISI_|^-$/.test(String(v).trim())
function cfg(n = 1) {
  const p = P(), s = n === 2 ? '2' : ''
  const c = {
    n, domain: String(p['domain' + s] || '').replace(/\/+$/, ''), plta: p['plta' + s], pltc: p['pltc' + s],
    egg: Number(p['egg' + s] || p.egg || 15), nest: Number(p['nest' + s] || p.nest || 5), node: Number(p['node' + s] || p.node || 1),
    location: Number(p['location' + s] || p.location || 1), docker: p['docker' + s] || p.docker || 'ghcr.io/parkervcp/yolks:nodejs_18',
  }
  c.ready = !!c.domain && /^https?:\/\//.test(c.domain) && !bad(c.plta)
  c.readyClient = !bad(c.pltc)
  return c
}
const notReadyMsg = (n = 1) => `Server ${n} belum diatur. Isi *global.panel.domain${n === 2 ? '2' : ''}* dan *plta${n === 2 ? '2' : ''}* di config.js lalu restart bot.`

async function call(c, kind, method, url, body, query, timeoutMs = 30000) {
  const t0 = Date.now()
  try {
    const r = await axios({
      method, url: c.domain + url, data: body, params: query, timeout: Math.max(1000, Number(timeoutMs) || 30000), validateStatus: () => true,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: 'Bearer ' + (kind === 'client' ? c.pltc : c.plta) },
    })
    return { ok: r.status >= 200 && r.status < 300, status: r.status, data: r.data, ms: Date.now() - t0 }
  } catch (e) {
    return { ok: false, status: 0, data: null, ms: Date.now() - t0, netError: e.code === 'ECONNABORTED' ? 'waktu habis (timeout)' : (e.code || e.message) }
  }
}
function why(r) {
  if (!r) return 'tidak diketahui'
  if (r.netError) return 'tidak bisa terhubung ke panel: ' + r.netError
  const e = r.data && r.data.errors && r.data.errors[0]
  if (e) return [e.detail || e.code, e.meta && e.meta.source_field ? `(kolom: ${e.meta.source_field})` : ''].filter(Boolean).join(' ')
  if (r.status === 401 || r.status === 403) return 'apikey PLTA/PLTC ditolak panel'
  if (r.status === 404) return 'data tidak ditemukan'
  return 'HTTP ' + r.status
}

const plans = () => P().plans || {}
const planKeys = () => Object.keys(plans())
const mbLabel = (v) => {
  if (!v) return 'Unlimited'
  if (v < 1000) return v + ' MB'
  const g = v / 1000, r = Math.round(g * 2) / 2
  return (Math.abs(g - r) <= 0.15 ? String(r) : g.toFixed(1)) + ' GB'
}
const cpuLabel = (v) => !v ? 'Unlimited' : v + '%'
function planOf(key) { const p = plans()[String(key).toLowerCase()]; return p ? { key: String(key).toLowerCase(), ram: Number(p.ram) || 0, disk: Number(p.disk) || 0, cpu: Number(p.cpu) || 0 } : null }
const planTitle = (key) => /^unli/.test(key) ? 'UNLIMITED' : String(key).toUpperCase()

const store = () => {
  const s = P().store || {}, L = global.links || {}
  return { name: s.name || 'XERYUU PANEL', web: s.web || L.website || '', contact: s.contact || '', expired: s.expired || '1 bulan', garansi: s.garansi || '15 hari', email: s.email || 'xeryuu.id', terms: Array.isArray(s.terms) ? s.terms : [] }
}

const validUser = (u) => /^[A-Za-z0-9][A-Za-z0-9_.-]{1,30}[A-Za-z0-9]$/.test(String(u || ''))
const makePassword = (u) => u + crypto.randomBytes(3).toString('hex').slice(0, 5)

async function createUser(c, { username, admin = false, lastName }) {
  const password = makePassword(username)
  const r = await call(c, 'app', 'POST', '/api/application/users', {
    email: `${String(username).toLowerCase()}@${store().email}`, username, first_name: username, last_name: lastName || (admin ? 'Admin' : username),
    language: 'en', ...(admin ? { root_admin: true } : {}), password,
  })
  if (!r.ok) return { ok: false, error: why(r), r }
  return { ok: true, user: r.data.attributes, password, r }
}
async function createServer(c, { name, userId, plan, description }) {
  const r = await call(c, 'app', 'POST', '/api/application/servers', {
    name, description: description || `${store().name} • ${new Date().toISOString().slice(0, 10)}`, user: userId, egg: c.egg, node: c.node,
    docker_image: c.docker,
    startup: 'if [[ -d .git ]] && [[ ${AUTO_UPDATE} == "1" ]]; then git pull; fi; if [[ ! -z ${NODE_PACKAGES} ]]; then /usr/local/bin/npm install ${NODE_PACKAGES}; fi; if [[ ! -z ${UNNODE_PACKAGES} ]]; then /usr/local/bin/npm uninstall ${UNNODE_PACKAGES}; fi; if [ -f /home/container/package.json ]; then /usr/local/bin/npm install; fi; /usr/local/bin/${CMD_RUN}',
    environment: { INST: 'npm', USER_UPLOAD: '0', AUTO_UPDATE: '0', CMD_RUN: 'npm start' },
    limits: { memory: plan.ram, swap: 0, disk: plan.disk, io: 500, cpu: plan.cpu },
    feature_limits: { databases: 5, backups: 5, allocations: 1 },
    deploy: { locations: [c.location], dedicated_ip: false, port_range: [] },
  })
  if (!r.ok) return { ok: false, error: why(r), r }
  return { ok: true, server: r.data.attributes, r }
}
const deleteUser = (c, id) => call(c, 'app', 'DELETE', '/api/application/users/' + id)
const deleteServer = (c, id) => call(c, 'app', 'DELETE', '/api/application/servers/' + id)
const suspend = (c, id, on = true) => call(c, 'app', 'POST', `/api/application/servers/${id}/${on ? 'suspend' : 'unsuspend'}`)
const listUsers = (c, page = 1) => call(c, 'app', 'GET', '/api/application/users', null, { page })
const listServers = (c, page = 1) => call(c, 'app', 'GET', '/api/application/servers', null, { page })
async function powerState(c, uuid) {
  if (!c.readyClient) return null
  const r = await call(c, 'client', 'GET', `/api/client/servers/${String(uuid).split('-')[0]}/resources`)
  return r.ok && r.data && r.data.attributes ? r.data.attributes.current_state : null
}
async function overview(c, timeoutMs = 10000) {
  const requestTimeout = Math.max(1000, Number(timeoutMs) || 10000)
  const [u, s, nd] = await Promise.all([
    call(c, 'app', 'GET', '/api/application/users', null, { per_page: 1 }, requestTimeout),
    call(c, 'app', 'GET', '/api/application/servers', null, { per_page: 1 }, requestTimeout),
    call(c, 'app', 'GET', '/api/application/nodes/' + c.node, null, undefined, requestTimeout),
  ])
  const out = { online: u.ok, ms: u.ms, error: u.ok ? null : why(u), users: u.ok ? u.data.meta.pagination.count : null, servers: s.ok ? s.data.meta.pagination.count : null, node: null }
  if (nd.ok && nd.data && nd.data.attributes) {
    const a = nd.data.attributes, al = a.allocated_resources || {}
    out.node = { name: a.name, memory: a.memory, disk: a.disk, memAlloc: al.memory, diskAlloc: al.disk, over: a.memory_overallocate }
  }
  return out
}

module.exports = {
  ROLES, ROLE_LABEL, num, pn, roleOf, rankOf, roleName, addRole, delRole, listRole, readRoles,
  cfg, notReadyMsg, call, why, plans, planKeys, planOf, planTitle, mbLabel, cpuLabel, store, validUser,
  createUser, createServer, deleteUser, deleteServer, suspend, listUsers, listServers, powerState, overview,
}
