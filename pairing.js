
"use strict";

const { startConnection, getConnectionState } = require("./src/connection.js");

async function main() {
  console.log("================================");
  console.log("       PAIS WHATSAPP PAIRING");
  console.log("================================");

  await startConnection();

  const timeout = Date.now() + 10 * 60 * 1000;

  while (Date.now() < timeout) {
    const state = getConnectionState();

    if (state.isConnected) {
      console.log("WhatsApp berhasil terhubung.");

      // Beri waktu agar credentials selesai disimpan.
      await new Promise(resolve => setTimeout(resolve, 5000));

      console.log("Session siap disimpan sebagai artifact.");
      process.exit(0);
    }

    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.error("Pairing timeout. Silakan jalankan ulang workflow.");
  process.exit(1);
}

main().catch(error => {
  console.error("PAIRING ERROR:", error);
  process.exit(1);
});
