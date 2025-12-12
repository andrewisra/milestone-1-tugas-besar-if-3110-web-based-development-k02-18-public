import { Router } from 'express';
import { httpSessionAuth } from '../middleware/httpSessionAuth';

const router = Router();

// Surface PHP session data via the Node gateway so the React app can read the role.
router.get('/validate', httpSessionAuth, (req, res) => {
  res.json({
    user: req.user,
    feature_flags: req.featureFlags ?? {
      chat_enabled: true,
      auction_enabled: true,
      checkout_enabled: true,
    },
  });
});

export default router;
