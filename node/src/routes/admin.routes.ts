import { Router } from "express";
import {
  loginAdmin,
  getUsers,
  getUserFlags,
  updateUserFlags,
  getGlobalFlags,
  updateGlobalFlags,
} from "../services/AdminServices";

import { adminJwtMiddleware } from "../middleware/adminJwt";
import { adminLoginLimiter } from "../middleware/rateLimiter";

const router = Router();

// LOGIN
router.post("/login", adminLoginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;
        const data = await loginAdmin(email, password);
        res.json(data);
    } catch (err: any) {
        res.status(401).json({ message: err.message });
    }
});

router.get("/users", adminJwtMiddleware, async (req, res) => {
  try {
    const search = (req.query.search as string) || "";
    const page = parseInt((req.query.page as string) || "1");
    const limit = 10;
    const offset = (page - 1) * limit;

    const result = await getUsers({ search, limit, offset });
    
    const totalPages = Math.ceil(result.total / limit);

    res.json({ 
        data: result.users,
        totalPages: totalPages 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

router.get("/users/:id/flags", adminJwtMiddleware, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const flags = await getUserFlags(userId);
    res.json({ data: flags });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch flags" });
  }
});

router.put("/users/:id/flags", adminJwtMiddleware, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const result = await updateUserFlags(userId, req.body);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/flags/global", adminJwtMiddleware, async (req, res) => {
  try {
    const flags = await getGlobalFlags();
    res.json({ data: flags });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch global flags" });
  }
});

router.put("/flags/global", adminJwtMiddleware, async (req, res) => {
  try {
    const result = await updateGlobalFlags(req.body);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
