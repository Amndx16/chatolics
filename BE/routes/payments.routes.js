// BE/routes/payments.routes.js
const express = require("express");
const router = express.Router();
const { createIncoming, createQuote, createOutgoing, getPaymentStatus } = require("../controllers/payments.controller");

router.post("/incoming", createIncoming);
router.post("/quote", createQuote);
router.post("/outgoing", createOutgoing);
router.get("/status/:id", getPaymentStatus);

module.exports = router;
