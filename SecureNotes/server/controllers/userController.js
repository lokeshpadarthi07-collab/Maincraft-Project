import User from "../models/User.js";
import Note from "../models/Note.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

// @desc    Get current user's profile and note stats
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = asyncHandler(async (req, res) => {
  const [user, noteCount, tags] = await Promise.all([
    User.findById(req.user._id).select("-password"),
    Note.countDocuments({ owner: req.user._id }),
    Note.distinct("tags", { owner: req.user._id }),
  ]);

  if (!user) {
    throw new AppError("User account not found.", 404);
  }

  res.status(200).json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    stats: {
      totalNotes: noteCount,
      totalTags: tags.length,
    },
  });
});

// @desc    Update current user's profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = asyncHandler(async (req, res) => {
  const { name, email, currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");
  if (!user) {
    throw new AppError("User account not found.", 404);
  }

  if (name !== undefined) {
    user.name = name.trim();
  }

  if (email !== undefined) {
    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail !== user.email) {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        throw new AppError("That email address is already in use.", 409);
      }
      user.email = normalizedEmail;
    }
  }

  if (newPassword) {
    if (!currentPassword) {
      throw new AppError(
        "Please enter your current password to set a new password.",
        400
      );
    }
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      throw new AppError("Current password is incorrect.", 400);
    }
    user.password = newPassword;
  }

  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    user: {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    },
  });
});
