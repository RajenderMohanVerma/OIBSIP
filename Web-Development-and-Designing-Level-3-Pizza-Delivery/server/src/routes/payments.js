const router = require('express').Router();
const express = require('express');
const { authenticate } = require('../middleware/auth');
const {
  createPaymentOrder,
  verifyPayment,
  handleWebhook,
} = require('../controllers/paymentController');

// Webhook must receive raw body for signature verification
router.post('/webhook', express.raw({ type: 'application/json' }), (req, res, next) => {
  // Preserve the exact raw payload for HMAC verification, then parse it
  // back to a JSON object for our handler
  if (Buffer.isBuffer(req.body)) {
    req.rawBody = req.body.toString('utf8');
    try {
      req.body = JSON.parse(req.rawBody);
    } catch (parseError) {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }
  }
  next();
}, handleWebhook);

router.post('/create-order', authenticate, createPaymentOrder);
router.post('/verify', authenticate, verifyPayment);

module.exports = router;

