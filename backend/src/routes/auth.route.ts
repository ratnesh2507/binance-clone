import { Router } from "express";
import { login, logout, me, signup } from "../controllers/auth.controller";
import { requireUser } from "../middleware/auth.middleware";

const router = Router();

router.post("/signup", signup);
router.post("/signin", login);
router.get("/me", requireUser, me);
router.post("/logout", logout);

export default router;
