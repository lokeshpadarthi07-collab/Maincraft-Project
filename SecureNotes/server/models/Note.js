import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Note title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    content: {
      type: String,
      required: [true, "Note content is required"],
      trim: true,
      minlength: [1, "Note content cannot be empty"],
    },
    tags: {
      type: [String],
      default: [],
      set: (values) => {
        if (!Array.isArray(values)) return [];
        const cleaned = values
          .map((tag) => (typeof tag === "string" ? tag.trim() : ""))
          .filter(Boolean);
        return [...new Set(cleaned)];
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Note owner is required"],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound index for fast per-user listing & sorting
noteSchema.index({ owner: 1, createdAt: -1 });
noteSchema.index({ tags: 1 });

const Note = mongoose.model("Note", noteSchema);

export default Note;
