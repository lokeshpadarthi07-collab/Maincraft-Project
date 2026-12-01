import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  Trash2,
  Loader2,
  AlertCircle,
  ShieldAlert,
  User,
} from "lucide-react";
import { noteService } from "../services/noteService";
import { extractErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { formatDateTime, estimateReadTime } from "../utils/formatDate";
import TagBadge from "../components/TagBadge";
import ConfirmDialog from "../components/ConfirmDialog";

export default function NoteDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const loadNote = async () => {
      try {
        setLoading(true);
        setErrorMessage("");
        setErrorStatus(null);
        const data = await noteService.getNoteById(id);
        if (mounted) {
          setNote(data.note);
        }
      } catch (err) {
        if (mounted) {
          setErrorStatus(err.response?.status || 500);
          setErrorMessage(extractErrorMessage(err, "Unable to load note details."));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadNote();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await noteService.deleteNote(id);
      toast.success("Note deleted permanently.");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to delete note."));
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="details-page">
        <div className="details-card loading-center">
          <Loader2 size={28} className="spin" />
          <p>Loading note details...</p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    const isForbidden = errorStatus === 403;
    return (
      <div className="error-panel">
        {isForbidden ? <ShieldAlert size={36} /> : <AlertCircle size={36} />}
        <h3>{isForbidden ? "Access Denied" : "Note Unavailable"}</h3>
        <p>{errorMessage}</p>
        <Link to="/dashboard" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Return to My Notes</span>
        </Link>
      </div>
    );
  }

  const ownerId = typeof note.owner === "object" ? note.owner._id : note.owner;
  const isOwner = ownerId === user?._id;

  return (
    <div className="details-page">
      <div className="details-topbar">
        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Notes</span>
        </Link>

        <div className="details-actions">
          {isOwner && (
            <Link to={`/notes/${note._id}/edit`} className="btn btn-secondary">
              <Edit3 size={16} />
              <span>Edit Note</span>
            </Link>
          )}
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <article className="details-card">
        <header className="details-header">
          <h1>{note.title}</h1>

          <div className="details-meta">
            <span>
              <Calendar size={14} /> Created {formatDateTime(note.createdAt)}
            </span>
            <span>
              <Clock size={14} /> Updated {formatDateTime(note.updatedAt)}
            </span>
            <span>{estimateReadTime(note.content)}</span>
            {typeof note.owner === "object" && !isOwner && (
              <span className="owner-chip">
                <User size={13} /> Author: {note.owner.name} ({note.owner.email})
              </span>
            )}
          </div>

          {note.tags?.length > 0 && (
            <div className="details-tags">
              {note.tags.map((tag) => (
                <TagBadge key={tag} label={tag} />
              ))}
            </div>
          )}
        </header>

        <div className="details-content">{note.content}</div>
      </article>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Note?"
        message={`Are you sure you want to permanently delete "${note.title}"? This action cannot be undone.`}
        confirmLabel="Delete Note"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
