# Baileys Cantarelllaa

<p align="center">
  <strong>The Advanced WhatsApp Web API & Automation Engine</strong><br>
  Maintained by <b>Cantarella-Corp</b>
</p>

<p align="center">
  <a href="https://whatsapp.com/channel/0029VaBOlsv002TEjlntTE2D"><img src="https://img.shields.io/badge/WhatsApp-Official%20Channel-25D366?style=for-the-badge&logo=whatsapp" alt="Official Channel" /></a>
  <a href="https://www.npmjs.com/package/cantarelllaa"><img src="https://img.shields.io/npm/v/cantarelllaa.svg?style=for-the-badge" alt="NPM Version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge" alt="License" /></a>
</p>

---

## 📌 Project Identity

- **Library Name:** Baileys Cantarelllaa
- **Package Name:** `cantarelllaa`
- **Organization / Brand:** Cantarella-Corp
- **Official Channel:** [https://whatsapp.com/channel/0029VaBOlsv002TEjlntTE2D](https://whatsapp.com/channel/0029VaBOlsv002TEjlntTE2D)

---

## 🚀 Key Features

### 1. Core Multi-Device Protocol
- Fully compatible with the latest WhatsApp Multi-Device protocol.
- End-to-end signal encryption (Noise XX handshake, Curve25519, AES-GCM, HMAC-SHA256).
- Pair Code & QR Code connection support.
- Multi-file authentication state management.
- Robust automatic session restoration & retry manager.

### 2. Custom Group History Builder (CFC-CCH Native Integration)
- Build, encrypt, and upload custom group history bundles directly through WhatsApp MMS servers.
- Custom message timestamps, sender attributes (`participant`, `pushName`, `fromMe`).
- Text, image, reactions, and quoted message support in history bundles.
- Fluent builder interface via `sock.customHistoryBuilder()` or `new CustomHistoryBuilder(sock)`.

### 3. Selective Message Delivery Engine (SPRNIXEL Native Integration)
- Deliver messages selectively to specific recipients or devices.
- Filtering modes: `include` and `exclude`.
- Device targeting modes: `all`, `primary` (device 0), or `secondary` (companion devices).
- LID (Linked Identity) & PN (Phone Number) mapping resolution.
- Group message encryption with dynamic Sender Key Distribution (SKDM).
- Support for individual chats, groups, newsletters, and status broadcasts.
- Use via `sock.relayMessageSelective(jid, message, options)` or pass selective options directly to `sock.sendMessage()` / `sock.relayMessage()`.

### 4. Native AutoJoin Channel System
- Automatically and safely joins official project channels upon connection stabilization.
- Non-blocking execution with bounded retries and exponential backoff.
- Completely transparent and safe; preserves established channel IDs without undocumented external requests.
- Easy opt-out by setting `autoJoinChannels: false` in your socket configuration.

---

## 📦 Installation

```bash
npm install cantarelllaa
```

---

## 🛠️ Quick Start

```typescript
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from 'cantarelllaa';

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        // Optional AutoJoin configuration (enabled by default)
        autoJoinChannels: true
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) startBot();
        } else if (connection === 'open') {
            console.log('Connected to WhatsApp via Baileys Cantarelllaa!');
        }
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const jid = msg.key.remoteJid;
        console.log('Received message from:', jid);
    });
}

startBot();
```

---

## 📖 Feature Usage

### Custom Group History (CFC-CCH)

```javascript
// Create history bundle with fluent builder
const builder = sock.customHistoryBuilder();

// Add text message to history
builder.addText('Welcome to the group history!', {
    participant: '628123456789@s.whatsapp.net',
    timestamp: Math.floor(Date.now() / 1000) - 3600,
    pushName: 'Admin'
});

// Add reaction to a message in history
builder.addReaction(firstMsg, '❤️', {
    participant: '628987654321@s.whatsapp.net',
    timestamp: Math.floor(Date.now() / 1000) - 1800
});

// Send custom group history to target recipient
await builder.send('120363000000000000@g.us', '628123456789@s.whatsapp.net');
```

### Selective Message Delivery (SPRNIXEL)

```javascript
// Send group message only to primary devices of specific participants (Include Mode)
await sock.relayMessageSelective(
    '120363000000000000@g.us',
    { conversation: 'Confidential announcement' },
    {
        mode: 'include',
        target: ['6281234567890@s.whatsapp.net', '6289876543210@s.whatsapp.net'],
        deviceMode: 'primary'
    }
);

// Exclude specific participants (Exclude Mode)
await sock.relayMessageSelective(
    '120363000000000000@g.us',
    { conversation: 'Message visible to everyone except target' },
    {
        mode: 'exclude',
        target: ['6281111111111@s.whatsapp.net']
    }
);
```

---

## 📄 License & Attribution

- **Baileys Cantarelllaa:** MIT License © 2026 Cantarella-Corp.
- **CFC-CCH:** Copyright © 2026 popioo. All rights reserved.
- **SPRNIXEL (NIXCODE):** Copyright © 2026 Nixel. All rights reserved.

Official Channel: [https://whatsapp.com/channel/0029VaBOlsv002TEjlntTE2D](https://whatsapp.com/channel/0029VaBOlsv002TEjlntTE2D)
