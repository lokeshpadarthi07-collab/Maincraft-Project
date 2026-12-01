import { body, param } from "express-validator";

export const noteIdValidation = [
  param("id").isMongoId().withMessage("Invalid note ID format"),
];

export const createNoteValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Note title is required")
    .isLength({ min: 3, max: 120 })
    .withMessage("Title must be between 3 and 120 characters"),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Note content is required")
    .isLength({ max: 20000 })
    .withMessage("Note content cannot exceed 20,000 characters"),
  body("tags")
    .optional()
    .isArray({ max: 10 })
    .withMessage("Tags must be an array with at most 10 items"),
  body("tags.*")
    .optional()
    .isString()
    .withMessage("Each tag must be a text string")
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage("Each tag must be between 1 and 30 characters"),
];

export const updateNoteValidation = [
  ...noteIdValidation,
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Note title is required")
    .isLength({ min: 3, max: 120 })
    .withMessage("Title must be between 3 and 120 characters"),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Note content is required")
    .isLength({ max: 20000 })
    .withMessage("Note content cannot exceed 20,000 characters"),
  body("tags")
    .optional()
    .isArray({ max: 10 })
    .withMessage("Tags must be an array with at most 10 items"),
  body("tags.*")
    .optional()
    .isString()
    .withMessage("Each tag must be a text string")
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage("Each tag must be between 1 and 30 characters"),
];
