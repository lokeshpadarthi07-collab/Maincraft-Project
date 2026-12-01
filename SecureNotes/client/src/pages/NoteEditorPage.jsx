import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Loader2,
  Plus,
  AlertCircle,
  Tag,
} from "lucide-react";
import { noteService } from "../services/noteService";
import { extractErrorMessage } from "../services/api";
import { useToast } from "../hooks/useToast";
import TagBadge from "../components/TagBadge";

export default function NoteEditorPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");

  const [loadingNote, setLoadingNote] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isEditMode) return;
    let mounted = true;

    const loadNote = async () => {
      try {
        setLoadingNote(true);
        setLoadError("");
        const data = await noteService.getNoteById(id);
        if (mounted && data.note) {
          setTitle(data.note.title || "");
          setContent(data.note.content || "");
          setTags(data.note.tags || []);
        }
      } catch (err) {
        if (mounted) {
          setLoadError(extractErrorMessage(err, "Unable to load this note for editing."));
        }
      } finally {
        if (mounted) setLoadingNote(false);
      }
    };

    loadNote();
    return () => {
      mounted = false;
    };
  }, [id, isEditMode]);

  const addTagValue = (raw) => {
    const cleaned = raw.trim().replace(/^#/, "");
    if (!cleaned) return;
    if (cleaned.length > 30) {
      setFieldErrors((prev) => ({ ...prev, tags: "Each tag must be 30 characters or fewer." }));
      return;
    }
    if (tags.length >= 10) {
      setFieldErrors((prev) => ({ ...prev, tags: "Maximum of 10 tags allowed per note." }));
      return;
    }
    if (!tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput("");
    setFieldErrors((prev) => ({ ...prev, tags: "" }));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTagValue(tagInput);
    } else if (e.key === "Backspace" && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1));
    }
  };

  const removeTag = (label) => {
    setTags((prev) => prev.filter((t) => t !== label));
  };

  const validate = () => {
    const errors = {};
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      errors.title = "Title is required.";
    } else if (trimmedTitle.length < 3) {
      errors.title = "Title must be at least 3 characters.";
    } else if (trimmedTitle.length > 120) {
      errors.title = "Title cannot exceed 120 characters.";
    }

    if (!trimmedContent) {
      errors.content = "Note content is required.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Include any pending text in the tag input before validating
    let finalTags = [...tags];
    const pendingTag = tagInput.trim().replace(/^#/, "");
    if (
      pendingTag &&
      pendingTag.length <= 30 &&
      finalTags.length < 10 &&
      !finalTags.some((t) => t.toLowerCase() === pendingTag.toLowerCase())
    ) {
      finalTags.push(pendingTag);
      setTags(finalTags);
      setTagInput("");
    }

    if (!validate()) return;

    try {
      setSaving(true);
      const payload = {
        title: title.trim(),
        content: content.trim(),
        tags: finalTags,
      };

      if (isEditMode) {
        const data = await noteService.updateNote(id, payload);
        toast.success("Note updated successfully.");
        navigate(`/notes/${data.note._id}`);
      } else {
        const data = await noteService.createNote(payload);
        toast.success("Note created successfully.");
        navigate(`/notes/${data.note._id}`);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to save note."));
    } finally {
      setSaving(false);
    }
  };

  if (loadingNote) {
    return (
      <div className="editor-page">
        <div className="editor-card loading-center">
          <Loader2 size={28} className="spin" />
          <p>Loading note...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="error-panel">
        <AlertCircle size={32} />
        <h3>Cannot edit note</h3>
        <p>{loadError}</p>
        <Link to="/dashboard" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="editor-page">
      <div className="page-header compact">
        <div>
          <Link to={isEditMode ? `/notes/${id}` : "/dashboard"} className="back-link">
            <ArrowLeft size={16} />
            <span>{isEditMode ? "Back to Note" : "Back to Dashboard"}</span>
          </Link>
          <h1>{isEditMode ? "Edit Note" : "Create New Note"}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="editor-card" noValidate>
        <div className="form-group">
          <div className="label-row">
            <label htmlFor="note-title">Title</label>
            <span className={`char-hint ${title.trim().length > 120 ? "over" : ""}`}>
              {title.trim().length}/120
            </span>
          </div>
          <input
            id="note-title"
            type="text"
            className={`text-input lg ${fieldErrors.title ? "has-error" : ""}`}
            placeholder="Give your note a clear title (min 3 characters)..."
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setFieldErrors((prev) => ({ ...prev, title: "" }));
            }}
            maxLength={120}
            disabled={saving}
          />
          {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="note-content">Content</label>
            <span className="char-hint">
              {wordCount} {wordCount === 1 ? "word" : "words"} • {content.length} chars
            </span>
          </div>
          <textarea
            id="note-content"
            className={`textarea-input ${fieldErrors.content ? "has-error" : ""}`}
            placeholder="Write your note content here... Organize thoughts, code notes, meeting minutes, or checklists."
            rows={12}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setFieldErrors((prev) => ({ ...prev, content: "" }));
            }}
            disabled={saving}
          />
          {fieldErrors.content && (
            <span className="field-error">{fieldErrors.content}</span>
          )}
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="note-tags">
              <Tag size={14} /> Tags (optional)
            </label>
            <span className="char-hint">{tags.length}/10 tags</span>
          </div>

          <div className="tag-input-box">
            <input
              id="note-tags"
              type="text"
              className="text-input"
              placeholder="Type a tag (e.g., React, Work, Security) and press Enter"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              disabled={saving || tags.length >= 10}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => addTagValue(tagInput)}
              disabled={saving || !tagInput.trim() || tags.length >= 10}
            >
              <Plus size={16} />
              <span>Add</span>
            </button>
          </div>

          {fieldErrors.tags && <span className="field-error">{fieldErrors.tags}</span>}

          {tags.length > 0 && (
            <div className="editor-tags-list">
              {tags.map((tag) => (
                <TagBadge key={tag} label={tag} onRemove={removeTag} />
              ))}
            </div>
          )}
        </div>

        <div className="editor-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(isEditMode ? `/notes/${id}` : "/dashboard")}
            disabled={saving}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <>
                <Loader2 size={17} className="spin" />
                <span>{isEditMode ? "Saving Changes..." : "Creating Note..."}</span>
              </>
            ) : (
              <>
                <Save size={17} />
                <span>{isEditMode ? "Save Changes" : "Save Note"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
