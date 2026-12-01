import Note from "../models/Note.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeTags = (tags) => {
  if (!Array.isArray(tags)) return [];
  const cleaned = tags
    .map((t) => (typeof t === "string" ? t.trim() : ""))
    .filter(Boolean);
  return [...new Set(cleaned)];
};

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private
export const createNote = asyncHandler(async (req, res) => {
  const { title, content, tags } = req.body;

  const note = await Note.create({
    title: title.trim(),
    content: content.trim(),
    tags: normalizeTags(tags),
    owner: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Note created successfully",
    note,
  });
});

// @desc    Get authenticated user's notes with search, tag filter, sort & pagination
// @route   GET /api/notes
// @access  Private
export const getNotes = asyncHandler(async (req, res) => {
  const { search = "", tag = "", sort = "newest" } = req.query;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
  const skip = (page - 1) * limit;

  const filter = { owner: req.user._id };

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
    const exactTagRegex = new RegExp(`^${escapeRegex(trimmedTag)}$`, "i");
    filter.tags = exactTagRegex;
  }

  let sortOption = { createdAt: -1 };
  if (sort === "oldest") {
    sortOption = { createdAt: 1 };
  } else if (sort === "updated") {
    sortOption = { updatedAt: -1 };
  }

  const [notes, totalNotes, availableTags] = await Promise.all([
    Note.find(filter).sort(sortOption).skip(skip).limit(limit).lean(),
    Note.countDocuments(filter),
    Note.distinct("tags", { owner: req.user._id }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalNotes / limit));

  res.status(200).json({
    success: true,
    notes,
    availableTags: availableTags.sort((a, b) => a.localeCompare(b)),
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

// @desc    Get a single note by ID (owner or admin only)
// @route   GET /api/notes/:id
// @access  Private
export const getNoteById = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id).populate(
    "owner",
    "name email role"
  );

  if (!note) {
    throw new AppError("Note not found.", 404);
  }

  const isOwner = note.owner._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new AppError("Access denied. You do not have permission to view this note.", 403);
  }

  res.status(200).json({
    success: true,
    note,
  });
});

// @desc    Update a note by ID (owner only)
// @route   PUT /api/notes/:id
// @access  Private
export const updateNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);

  if (!note) {
    throw new AppError("Note not found.", 404);
  }

  const isOwner = note.owner.toString() === req.user._id.toString();
  if (!isOwner) {
    throw new AppError("Access denied. You can only edit your own notes.", 403);
  }

  note.title = req.body.title.trim();
  note.content = req.body.content.trim();
  if (req.body.tags !== undefined) {
    note.tags = normalizeTags(req.body.tags);
  }

  const updatedNote = await note.save();

  res.status(200).json({
    success: true,
    message: "Note updated successfully",
    note: updatedNote,
  });
});

// @desc    Delete a note by ID (owner or admin)
// @route   DELETE /api/notes/:id
// @access  Private
export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);

  if (!note) {
    throw new AppError("Note not found.", 404);
  }

  const isOwner = note.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new AppError("Access denied. You can only delete your own notes.", 403);
  }

  await note.deleteOne();

  res.status(200).json({
    success: true,
    message: "Note deleted successfully",
    deletedId: req.params.id,
  });
});
