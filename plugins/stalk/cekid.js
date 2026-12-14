import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekid":
{
    if (!isCreator && !isAdmins) return replyV1("Hxeryuu-ai admin/creator yang bisa menggunakan ini!");

    let groups = await conn.groupFetchAllParticipating();
    let groupList = Object.values(groups);

    if (!groupList.length) return replyV1("Bot belum join grup apapun!");

    let preview = groupList.slice(0, 5).map((g, i) => \`\${i+1}. \${g.subject}\`).join("\\n");
    await conn.sendMessage(m.chat, {
        text: \`⚡ *XnalzNotDev GROUP LIST* ⚡\\n\\nContoh grup:\\n\${preview}\\n\\nKlik tombol di bawah untuk pilih grup dan dapatkan ID:\`,
    }, { quoted: m });

    await new Promise(res => setTimeout(res, 800));

    let rows = groupList.map(g => ({
        title: g.subject || "No Name",
        description: "Klik untuk menyalin ID grup",
        id: \`.copyid \${g.id}\` // nanti bikin case copyid
    }));

    await conn.sendMessage(m.chat, {
        text: "📂 Pilih grup untuk mendapatkan ID:",
        buttons: [
            {
                buttonId: "select_group",
                buttonText: { displayText: "⚡ LIST GRUP BOT" },
                type: 4,
                nativeFlowInfo: {
                    name: "single_select",
                    paramsJson: JSON.stringify({
                        title: "Grup Bot Join",
                        sections: [
                            {
                                title: "Pilih Grup",
                                rows: rows
                            }
                        ]
                    })
                }
            }
        ]
    }, { quoted: qtoko });
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:cekid",
  commands: ["cekid"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
