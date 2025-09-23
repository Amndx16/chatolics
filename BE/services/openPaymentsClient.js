// BE/services/openPaymentsClient.js
const fs = require("fs");
const path = require("path");

async function createClient(isSender = false) {
  const { createAuthenticatedClient } = await import("@interledger/open-payments");

  if (isSender) {
    // Cliente remitente (usuario que paga)
    return await createAuthenticatedClient({
      walletAddressUrl: "https://ilp.interledger-test.dev/pruebatre",
      keyId: "48d0c767-b26f-4253-927d-8cf6da19f053",
      privateKey: fs.readFileSync(path.join(__dirname, "../private-sender.key"), "utf8"),
    });
  } else {
    // Cliente receptor (TrendLens)
    return await createAuthenticatedClient({
      walletAddressUrl: "https://ilp.interledger-test.dev/trendlens",
      keyId: "25ec50f6-dfe5-4242-9008-accbfe969b55",
      privateKey: fs.readFileSync(path.join(__dirname, "../private-receiver.key"), "utf8"),
    });
  }
}

module.exports = { createClient };
