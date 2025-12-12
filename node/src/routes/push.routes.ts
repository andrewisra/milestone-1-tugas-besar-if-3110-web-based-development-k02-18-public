// node/src/routes/push.routes.ts
import { Router } from 'express';

const router = Router();

// In-memory storage for demo purposes
const subscriptions: any[] = [];

router.post('/subscribe', (req, res) => {
  const sub = req.body;
  if (!sub || !sub.endpoint) return res.status(400).json({ message: 'Invalid subscription' });
  const exists = subscriptions.find((s) => s.endpoint === sub.endpoint);
  if (!exists) subscriptions.push(sub);
  res.json({ success: true });
});

router.post('/unsubscribe', (req, res) => {
  const { endpoint } = req.body || {};
  if (!endpoint) return res.status(400).json({ message: 'Missing endpoint' });
  const idx = subscriptions.findIndex((s) => s.endpoint === endpoint);
  if (idx >= 0) subscriptions.splice(idx, 1);
  res.json({ success: true });
});

// Broadcast a simple notification payload to all registered clients (demo)
router.post('/broadcast', async (_req, res) => {
  // Normally you would use web-push and send to each subscription.
  // For simplicity, we just acknowledge here.
  res.json({ success: true, count: subscriptions.length });
});

export default router;
