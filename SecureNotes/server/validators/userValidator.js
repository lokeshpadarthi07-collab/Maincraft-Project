import { body } from "express-validator";

export const updateProfileValidation = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Full name cannot be empty")
    .isLength({ min: 2, max: 80 })
    .withMessage("Full name must be between 2 and 80 characters"),
  body("email")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Email cannot be empty")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
  body("currentPassword")
    .optional()
    .isString()
    .withMessage("Current password must be a string"),
  body("newPassword")
    .optional()
    .isLength({ min: 6, max: 128 })
    .withMessage("New password must be at least 6 characters long")
    .matches(/[A-Za-z]/)
    .withMessage("New password must contain at least one letter")
    .matches(/\d/)
    .withMessage("New password must contain at least one number"),
];
