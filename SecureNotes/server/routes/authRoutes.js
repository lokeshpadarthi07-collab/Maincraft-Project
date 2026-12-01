import express from "express";
import { registerUser, loginUser, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authRateLimiter } from "../middleware/rateLimitMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { registerValidation, loginValidation } from "../validators/authValidator.js";

const router = express.Router();

router.post("/register", authRateLimiter, registerValidation, validate, registerUser);
router.post("/login", authRateLimiter, loginValidation, validate, loginUser);
router.get("/me", protect, getMe);

export default router;
