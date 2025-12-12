import { Router, Response } from "express";
import { getAllUserFlags } from "../services/FeatureFlagService";
import { userAuthMiddleware, AuthenticatedRequest } from "../middleware/userAuth";

const router = Router();

router.get("/status", userAuthMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.user_id;

    if (!userId) {
        return res.status(400).json({ message: "User ID is missing from token" });
    }
    const flags = await getAllUserFlags(userId);
    
    res.json({ 
      user_id: userId,
      data: flags 
    });
    
  } catch (err: any) {
    console.error("Flag Error:", err);
    res.status(500).json({ message: "Error checking flags" });
  }
});

export default router;