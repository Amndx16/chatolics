// BE/controllers/payments.controller.js
require("dotenv").config();
const { createClient } = require("../services/openPaymentsClient");

// 1) Crear incoming payment (boleto digital)
async function createIncoming(req, res) {
  try {
    const { value } = req.body;

    const client = await createClient(false); // receptor (TrendLens)

    const receivingWalletAddress = await client.walletAddress.get({
      url: "https://ilp.interledger-test.dev/trendlens",
    });

    const sendingWalletAddress = await client.walletAddress.get({
      url: "https://ilp.interledger-test.dev/pruebatre",
    });

    const incomingPaymentGrant = await client.grant.request(
      { url: receivingWalletAddress.authServer },
      {
        access_token: {
          access: [{ type: "incoming-payment", actions: ["read", "complete", "create"] }],
        },
      }
    );

    const incomingPayment = await client.incomingPayment.create(
      {
        url: receivingWalletAddress.resourceServer,
        accessToken: incomingPaymentGrant.access_token.value,
      },
      {
        walletAddress: receivingWalletAddress.id,
        incomingAmount: {
          assetCode: receivingWalletAddress.assetCode,
          assetScale: receivingWalletAddress.assetScale,
          value: String(value || "1000"),
        },
      }
    );

    res.json({
      msg: "Incoming payment creado ✅",
      incomingPayment,
    });
  } catch (e) {
    console.error("Error creando incoming payment:", e);
    res.status(500).json({ error: "Error creando incoming payment", detail: e.message });
  }
}

// 2) Crear quote (cotización)
async function createQuote(req, res) {
  try {
    const { incomingPaymentId } = req.body;
    if (!incomingPaymentId) {
      return res.status(400).json({ error: "Falta incomingPaymentId" });
    }

    const client = await createClient(true); // remitente (usuario que paga)

    const sendingWalletAddress = await client.walletAddress.get({
      url: "https://ilp.interledger-test.dev/pruebatre",
    });

    const quoteGrant = await client.grant.request(
      { url: sendingWalletAddress.authServer },
      {
        access_token: {
          access: [{ type: "quote", actions: ["create", "read"] }],
        },
      }
    );

    const quote = await client.quote.create(
      {
        url: sendingWalletAddress.resourceServer,
        accessToken: quoteGrant.access_token.value,
      },
      {
        walletAddress: sendingWalletAddress.id,
        receiver: incomingPaymentId,
        method: "ilp",
      }
    );

    res.json({
      msg: "Quote creada ✅",
      quote,
    });
  } catch (e) {
    console.error("Error creando quote:", e);
    res.status(500).json({ error: "Error creando quote", detail: e.message });
  }
}

// 3) Crear outgoing payment
async function createOutgoing(req, res) {
  try {
    const { quoteId } = req.body;
    if (!quoteId) {
      return res.status(400).json({ error: "Falta quoteId" });
    }

    const client = await createClient(true); // remitente

    const sendingWalletAddress = await client.walletAddress.get({
      url: "https://ilp.interledger-test.dev/pruebatre",
    });

    // Pedir la quote completa
    const quote = await client.quote.get({ url: quoteId });

    // Pedir grant con límites basados en la quote
    const outgoingGrant = await client.grant.request(
      { url: sendingWalletAddress.authServer },
      {
        access_token: {
          access: [
            {
              type: "outgoing-payment",
              actions: ["read", "create"],
              limits: {
                debitAmount: {
                  assetCode: quote.debitAmount.assetCode,
                  assetScale: quote.debitAmount.assetScale,
                  value: quote.debitAmount.value,
                },
              },
              identifier: sendingWalletAddress.id,
            },
          ],
        },
      }
    );

    // Crear outgoing payment
    const outgoingPayment = await client.outgoingPayment.create(
      {
        url: sendingWalletAddress.resourceServer,
        accessToken: outgoingGrant.access_token.value,
      },
      {
        walletAddress: sendingWalletAddress.id,
        quoteId: quoteId,
      }
    );

    res.json({
      msg: "Outgoing payment creado ✅",
      outgoingPayment,
    });
  } catch (e) {
    console.error("Error creando outgoing payment:", e);
    res.status(500).json({ error: "Error creando outgoing payment", detail: e.message });
  }
}

// 4) Consultar estado de un pago
async function getPaymentStatus(req, res) {
  try {
    const { id } = req.params;

    const client = await createClient(false); // receptor

    const payment = await client.incomingPayment.get({ url: id });

    res.json({
      msg: "Estado del pago ✅",
      payment,
    });
  } catch (e) {
    console.error("Error consultando estado:", e);
    res.status(500).json({ error: "Error consultando estado", detail: e.message });
  }
}

module.exports = { createIncoming, createQuote, createOutgoing, getPaymentStatus };
