import express from "express";
import {
  getAdminStats,
  getAllNotesAdmin,
  deleteNoteAdmin,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import { noteIdValidation } from "../validators/noteValidator.js";

const router = express.Router();

// Strictly enforce both authentication and admin role on the backend
router.use(protect, authorizeRoles("admin"));

router.get("/stats", getAdminStats);
router.get("/notes", getAllNotesAdmin);
router.delete("/notes/:id", noteIdValidation, validate, deleteNoteAdmin);

export default router;
