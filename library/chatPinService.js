export async function setWhatsAppChatPin(conn, chatJid, pinned) {
  const jid = String(chatJid || '').trim();
  if (!jid || !/@(?:s\.whatsapp\.net|c\.us|lid|g\.us)$/i.test(jid)) {
    throw new TypeError('ID chat WhatsApp tidak valid.');
  }
  if (!conn || typeof conn.chatModify !== 'function') {
    throw new Error('Koneksi WhatsApp tidak menyediakan chatModify(); fitur pin chat tidak didukung oleh socket aktif.');
  }
  const result = await conn.chatModify({ pin: Boolean(pinned) }, jid);
  return { submitted: true, chat: jid, pinned: Boolean(pinned), result };
}

export default { setWhatsAppChatPin };
