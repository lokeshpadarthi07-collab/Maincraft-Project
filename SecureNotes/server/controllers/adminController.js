import User from "../models/User.js";
import Note from "../models/Note.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc    Get platform-wide statistics for Admin Dashboard
// @route   GET /api/admin/stats
// @access  Private / Admin
export const getAdminStats = asyncHandler(async (req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    totalAdmins,
    totalNotes,
    notesLast7Days,
    recentUsers,
    topTags,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "admin" }),
    Note.countDocuments(),
    Note.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    User.find()
      .select("name email role createdAt")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Note.aggregate([
      { $unwind: "$tags" },
      { $group: { _id: "$tags", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
      { $project: { _id: 0, tag: "$_id", count: 1 } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalAdmins,
      standardUsers: totalUsers - totalAdmins,
      totalNotes,
      notesLast7Days,
      topTags,
      recentUsers,
    },
  });
});

// @desc    Get all notes across all users (Admin moderation view)
// @route   GET /api/admin/notes
// @access  Private / Admin
export const getAllNotesAdmin = asyncHandler(async (req, res) => {
  const { search = "", tag = "", sort = "newest" } = req.query;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {};

  const trimmedSearch = typeof search === "string" ? search.trim() : "";
  if (trimmedSearch) {
    const safeRegex = new RegExp(escapeRegex(trimmedSearch), "i");
    filter.$or = [
      { title: safeRegex },
      { content: safeRegex },
      { tags: safeRegex },
    ];
  }

  const trimmedTag = typeof tag === "string" ? tag.trim() : "";
  if (trimmedTag) {
    filter.tags = new RegExp(`^${escapeRegex(trimmedTag)}$`, "i");
  }

  let sortOption = { createdAt: -1 };
  if (sort === "oldest") {
    sortOption = { createdAt: 1 };
  }

  const [notes, totalNotes] = await Promise.all([
    Note.find(filter)
      .populate("owner", "name email role")
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    Note.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalNotes / limit));

  res.status(200).json({
    success: true,
    notes,
    pagination: {
      currentPage: page,
      limit,
      totalNotes,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  });
});

// @desc    Moderate / delete any note by ID
// @route   DELETE /api/admin/notes/:id
// @access  Private / Admin
export const deleteNoteAdmin = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);

  if (!note) {
    throw new AppError("Note not found.", 404);
  }

  await note.deleteOne();

  res.status(200).json({
    success: true,
    message: "Note removed by administrator.",
    deletedId: req.params.id,
  });
});
