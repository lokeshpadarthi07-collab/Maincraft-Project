import { Link } from "react-router-dom";
import { Calendar, Edit3, Eye, Trash2 } from "lucide-react";
import TagBadge from "./TagBadge";
import { formatDate } from "../utils/formatDate";

export default function NoteCard({
  note,
  viewMode = "grid",
  onTagClick,
  onDeleteRequest,
}) {
  const snippet =
    note.content.length > 165
      ? `${note.content.slice(0, 165).trim()}...`
      : note.content;

  return (
    <article className={`note-card ${viewMode === "list" ? "note-card-list" : ""}`}>
      <div className="note-card-main">
        <div className="note-card-top">
          <Link to={`/notes/${note._id}`} className="note-card-title">
            {note.title}
          </Link>
          <span className="note-card-date">
            <Calendar size={13} />
            <span>{formatDate(note.updatedAt || note.createdAt)}</span>
          </span>
        </div>

        <p className="note-card-snippet">{snippet}</p>

        {note.tags?.length > 0 && (
          <div className="note-card-tags">
            {note.tags.slice(0, 5).map((tag) => (
              <TagBadge key={tag} label={tag} onClick={onTagClick} />
            ))}
            {note.tags.length > 5 && (
              <span className="tag-overflow">+{note.tags.length - 5}</span>
            )}
          </div>
        )}
      </div>

      <div className="note-card-actions">
        <Link to={`/notes/${note._id}`} className="btn-ghost-sm" title="View note">
          <Eye size={15} />
          <span>View</span>
        </Link>
        <Link to={`/notes/${note._id}/edit`} className="btn-ghost-sm" title="Edit note">
          <Edit3 size={15} />
          <span>Edit</span>
        </Link>
        <button
          type="button"
          className="btn-ghost-sm danger"
          onClick={() => onDeleteRequest(note)}
          title="Delete note"
        >
          <Trash2 size={15} />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}
