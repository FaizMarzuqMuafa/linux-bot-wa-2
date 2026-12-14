import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "r16c4":
{
if (!isCreator) return replyV1(mess.owner)
if (!text) return
const vpsSettings = global.vpsConfig || {}
const vpsToken = String(vpsSettings.apiToken || global.apiDigitalOcean || "").trim()
if (vpsSettings.enabled === false) return replyV1("Sistem auto-order VPS sedang dinonaktifkan di settings.js.")
if (!vpsToken || vpsToken === "-") return replyV1("Token VPS belum diisi. Atur global.vpsConfig.apiToken di settings.js; ini berbeda dari konfigurasi Panel.")
    await sleep(1000)
    const sizeSlug = String(vpsSettings.sizeOptions?.[command] || ({
        r1c1: "s-1vcpu-1gb",
        r2c1: "s-1vcpu-2gb",
        r2c2: "s-2vcpu-2gb",
        r4c2: "s-2vcpu-4gb",
        r8c4: "s-4vcpu-8gb",
        r16c4: "s-4vcpu-16gb-amd"
    })[command] || "")
    const region = String(vpsSettings.region || "sgp1").trim()
    const imageSlug = String(vpsSettings.image || "ubuntu-24-04-x64").trim()
    const apiBaseUrl = String(vpsSettings.apiBaseUrl || "https://api.digitalocean.com/v2").trim().replace(/\\/$/, "")
    const pollIntervalMs = Math.max(2000, Number(vpsSettings.pollIntervalMs || 5000))
    const readyTimeoutMs = Math.max(pollIntervalMs, Number(vpsSettings.readyTimeoutMs || 180000))
    if (!sizeSlug) return replyV1(\`Ukuran VPS untuk \${command} belum disetel di global.vpsConfig.sizeOptions.\`)
    let hostname = text.toLowerCase().trim()
    if (!/^[a-z0-9][a-z0-9.-]{0,62}$/.test(hostname)) return replyV1("Hostname tidak valid. Gunakan huruf kecil, angka, titik, atau tanda minus; mulai dengan huruf/angka.")
    try {
        const dropletData = {
            name: hostname,
            region,
            size: sizeSlug,
            image: imageSlug,
            ssh_keys: [],
            backups: Boolean(vpsSettings.backups),
            ipv6: Boolean(vpsSettings.ipv6),
            user_data: null,
            tags: Array.isArray(vpsSettings.tags) ? vpsSettings.tags : ["xeryuu-auto-order"]
        }
        const password = await generateRandomPassword()
        dropletData.user_data = \`#cloud-config\\npassword: \${password}\\nchpasswd: { expire: False }\\nssh_pwauth: true\`
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': \`Bearer \${vpsToken}\`
        }
        const response = await fetch(\`\${apiBaseUrl}/droplets\`, {
            method: 'POST', headers, body: JSON.stringify(dropletData)
        })
        const responseData = await response.json().catch(() => ({}))
        if (!response.ok || !responseData?.droplet?.id) {
            const detail = responseData?.message || responseData?.errors?.map(item => item?.detail || item?.message).filter(Boolean).join('; ') || \`HTTP \${response.status}\`
            throw new Error(\`DigitalOcean menolak pembuatan VPS: \${detail}\`)
        }
        const dropletId = responseData.droplet.id
        await replyV1(\`Permintaan VPS diterima. Menunggu VPS aktif...\\nID: \${dropletId}\\nRegion: \${region}\\nImage: \${imageSlug}\`)
        const startedAt = Date.now()
        let ipVPS = "Belum tersedia; periksa kembali status VPS di DigitalOcean"
        let dropletStatus = "creating"
        while (Date.now() - startedAt < readyTimeoutMs) {
            await new Promise(resolve => setTimeout(resolve, pollIntervalMs))
            const dropletResponse = await fetch(\`\${apiBaseUrl}/droplets/\${dropletId}\`, { method: 'GET', headers })
            const detailData = await dropletResponse.json().catch(() => ({}))
            if (!dropletResponse.ok || !detailData?.droplet) {
                const detail = detailData?.message || detailData?.errors?.map(item => item?.detail || item?.message).filter(Boolean).join('; ') || \`HTTP \${dropletResponse.status}\`
                throw new Error(\`VPS dibuat tetapi detailnya gagal dibaca: \${detail}\`)
            }
            const createdDroplet = detailData.droplet
            dropletStatus = String(createdDroplet.status || dropletStatus)
            const ipv4 = createdDroplet.networks?.v4?.find(network => network.type === 'public' && network.ip_address)?.ip_address
            if (ipv4) ipVPS = ipv4
            if (dropletStatus === 'active' && ipv4) break
        }
        const messageText = \`VPS \${dropletStatus === 'active' ? 'berhasil dibuat' : 'sudah dipesan, tetapi masih diproses'}!\\n\\n\` +
            \`ID: \${dropletId}\\n\` +
            \`Status: \${dropletStatus}\\n\` +
            \`Region: \${region}\\n\` +
            \`Spesifikasi: \${sizeSlug}\\n\` +
            \`OS: \${imageSlug}\\n\` +
            \`IP VPS: \${ipVPS}\\n\` +
            \`Password awal: \${password}\\n\\n\` +
            \`Simpan data login ini dengan aman dan segera ubah password setelah login.\`
        await conn.sendMessage(m.chat, { text: messageText })
    } catch (err) {
        console.error('[VPS AUTO-ORDER]', err?.stack || err)
        return replyV1(\`Terjadi kesalahan pada auto-order VPS: \${err?.message || err}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:r16c4",
  commands: ["r16c4"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
