import express from "express";
import {
  getUserProfile,
  updateUserProfile,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { updateProfileValidation } from "../validators/userValidator.js";

const router = express.Router();

router.use(protect);

router
  .route("/profile")
  .get(getUserProfile)
  .put(updateProfileValidation, validate, updateUserProfile);

export default router;
