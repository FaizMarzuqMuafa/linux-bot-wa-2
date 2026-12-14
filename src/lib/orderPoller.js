/**
 * Order store + optional polling stub.
 * Stores orders in-memory and provides lookup helpers used by store plugins.
 * Note: persistence/payment polling is not fully implemented in this build.
 */
const orders = new Map()

function normalizeOrder(orderId, data = {}) {
  return {
    orderId,
    status: data.status || 'pending',
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: data.updatedAt || null,
    items: Array.isArray(data.items) ? data.items : [],
    total: Number(data.total || 0),
    buyerJid: data.buyerJid || data.userJid || null,
    groupId: data.groupId || data.chat || null,
    ...data
  }
}

function createOrder(orderId, data = {}) {
  const order = normalizeOrder(orderId, data)
  orders.set(orderId, order)
  return order
}

function getOrder(orderId) {
  if (!orderId) return null
  return orders.get(String(orderId).toUpperCase()) || orders.get(orderId) || null
}

function updateOrder(orderId, patch = {}) {
  const cur = getOrder(orderId)
  if (!cur) return null
  const next = {
    ...cur,
    ...patch,
    orderId: cur.orderId,
    updatedAt: new Date().toISOString()
  }
  orders.set(cur.orderId, next)
  return next
}

function listOrders() {
  return [...orders.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

function listOrdersByUser(userJid) {
  if (!userJid) return []
  return listOrders().filter(o => o.buyerJid === userJid || o.userJid === userJid)
}

function getOrdersByBuyer(buyerJid) {
  return listOrdersByUser(buyerJid)
}

function getOrdersByGroup(groupId) {
  if (!groupId) return []
  return listOrders().filter(o => o.groupId === groupId || o.chat === groupId)
}

function startOrderPoller(_sock) {
  // No-op stub: real implementation would poll payment provider and notify buyers/admins.
  return { stop() {} }
}

module.exports = {
  createOrder,
  getOrder,
  updateOrder,
  listOrders,
  listOrdersByUser,
  getOrdersByBuyer,
  getOrdersByGroup,
  startOrderPoller
}
