import { validationResult } from "express-validator";
import AppError from "../utils/AppError.js";

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formattedErrors = result.array().map((err) => ({
      field: err.path || err.param || "field",
      message: err.msg,
    }));

    return next(
      new AppError(
        formattedErrors[0]?.message || "Validation failed. Please check your input.",
        400,
        formattedErrors
      )
    );
  }
  next();
};

export default validate;
