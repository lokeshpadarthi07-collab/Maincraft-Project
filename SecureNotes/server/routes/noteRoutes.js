import express from "express";
import {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} from "../controllers/noteController.js";
import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
  createNoteValidation,
  updateNoteValidation,
  noteIdValidation,
} from "../validators/noteValidator.js";

const router = express.Router();

// Every notes route requires a valid JWT token
router.use(protect);

router
  .route("/")
  .get(getNotes)
  .post(createNoteValidation, validate, createNote);

router
  .route("/:id")
  .get(noteIdValidation, validate, getNoteById)
  .put(updateNoteValidation, validate, updateNote)
  .delete(noteIdValidation, validate, deleteNote);

export default router;
