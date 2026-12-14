import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "sahamindo":
{
    const symbolInput = String(text || args?.[0] || '').trim().split(/\\s+/)[0];
    if (!symbolInput) {
        try {
            const ihsg = await indonesiaTools.getIndonesianStockQuote('IHSG');
            return replyV1(
                \`\${indonesiaTools.formatStockQuote(ihsg)}\\n\\n\` +
                \`Contoh saham BEI: \${prefix}ceksaham BBCA atau \${prefix}ceksaham TLKM.JK\\n\` +
                \`Contoh internasional: \${prefix}ceksaham AAPL atau \${prefix}ceksaham MSFT\\n\` +
                \`Indeks IHSG: \${prefix}ceksaham IHSG\\n\\n\` +
                \`Data berasal dari Yahoo Finance Chart API dan bisa tertunda; bukan nasihat investasi.\`
            );
        } catch (error) {
            return replyV1(\`Contoh: \${prefix}ceksaham BBCA, \${prefix}ceksaham AAPL, atau \${prefix}ceksaham IHSG\\n\\nIHSG juga dapat dicari langsung.\\nDetail: \${String(error?.message || error).slice(0, 180)}\`);
        }
    }
    try {
        const quote = await indonesiaTools.getIndonesianStockQuote(symbolInput);
        let result = indonesiaTools.formatStockQuote(quote);

        if (quote.symbol !== '^JKSE') {
            try {
                const ihsg = await indonesiaTools.getIndonesianStockQuote('IHSG');
                result += \`\\n\\n\${indonesiaTools.formatStockQuote(ihsg)}\`;
            } catch (ihsgError) {
                result += \`\\n\\n📊 IHSG: belum dapat diambil sekarang (\${String(ihsgError?.message || ihsgError).slice(0, 100)}).\`;
            }
        }
        result += \`\\n\\n⚠️ Data informasi, dapat tertunda; bukan nasihat investasi.\`;
        return replyV1(result);
    } catch (error) {
        return replyV1(\`❌ Gagal mengambil kutipan saham/indeks.\\n\${String(error?.message || error).slice(0, 240)}\\n\\nFormat: \${prefix}ceksaham BBCA | AAPL | IHSG\`);
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:sahamindo",
  commands: ["sahamindo"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
