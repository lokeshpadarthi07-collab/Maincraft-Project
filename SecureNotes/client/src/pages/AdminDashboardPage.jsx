import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  FileText,
  Shield,
  TrendingUp,
  Search,
  Trash2,
  Eye,
  RefreshCw,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import { adminService } from "../services/adminService";
import { extractErrorMessage } from "../services/api";
import { useToast } from "../hooks/useToast";
import { useDebounce } from "../hooks/useDebounce";
import { formatDate } from "../utils/formatDate";
import TagBadge from "../components/TagBadge";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";

export default function AdminDashboardPage() {
  const { toast } = useToast();

  const [stats, setStats] = useState(null);
  const [notes, setNotes] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 10,
    totalNotes: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 350);
  const [page, setPage] = useState(1);

  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [error, setError] = useState("");

  const [noteToModerate, setNoteToModerate] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      setLoadingStats(true);
      const data = await adminService.getStats();
      setStats(data.stats);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to fetch admin statistics."));
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchAllNotes = useCallback(async () => {
    try {
      setLoadingNotes(true);
      setError("");
      const data = await adminService.getAllNotes({
        search: debouncedSearch,
        page,
        limit: 10,
      });
      setNotes(data.notes || []);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load platform notes."));
    } finally {
      setLoadingNotes(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchAllNotes();
  }, [fetchAllNotes]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const handleModerateDelete = async () => {
    if (!noteToModerate) return;
    try {
      setDeleting(true);
      await adminService.deleteNote(noteToModerate._id);
      toast.success("Note removed by administrator.");
      setNoteToModerate(null);
      fetchAllNotes();
      fetchStats();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to moderate note."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">ROLE-BASED ADMINISTRATION</span>
          <h1>Admin Dashboard</h1>
          <p className="page-subtitle">
            Monitor platform activity, review user accounts, and moderate notes.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            fetchStats();
            fetchAllNotes();
          }}
        >
          <RefreshCw size={16} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="stats-grid four-col">
        <div className="stat-card">
          <div className="stat-icon indigo">
            <Users size={20} />
          </div>
          <div>
            <span className="stat-label">Total Users</span>
            <strong className="stat-value">
              {loadingStats ? "—" : stats?.totalUsers ?? 0}
            </strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <FileText size={20} />
          </div>
          <div>
            <span className="stat-label">Total Notes</span>
            <strong className="stat-value">
              {loadingStats ? "—" : stats?.totalNotes ?? 0}
            </strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon sky">
            <TrendingUp size={20} />
          </div>
          <div>
            <span className="stat-label">Notes (Last 7 Days)</span>
            <strong className="stat-value">
              {loadingStats ? "—" : stats?.notesLast7Days ?? 0}
            </strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <Shield size={20} />
          </div>
          <div>
            <span className="stat-label">Admin Accounts</span>
            <strong className="stat-value">
              {loadingStats ? "—" : stats?.totalAdmins ?? 0}
            </strong>
          </div>
        </div>
      </div>

      {/* Notes Moderation Table */}
      <section className="admin-panel-card">
        <div className="admin-panel-header">
          <div>
            <h2>All Notes Moderation</h2>
            <p>View or remove notes across all registered accounts.</p>
          </div>
          <div className="search-field compact">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search all notes..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                className="clear-input-btn"
                onClick={() => setSearchInput("")}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {loadingNotes ? (
          <div className="loading-center">
            <Loader2 size={24} className="spin" />
            <p>Loading platform notes...</p>
          </div>
        ) : notes.length === 0 ? (
          <div className="admin-empty">No notes match the current filter.</div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Owner</th>
                  <th>Tags</th>
                  <th>Created</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {notes.map((note) => (
                  <tr key={note._id}>
                    <td>
                      <strong className="table-note-title">{note.title}</strong>
                      <p className="table-note-snippet">
                        {note.content.slice(0, 75)}
                        {note.content.length > 75 ? "..." : ""}
                      </p>
                    </td>
                    <td>
                      <div className="table-owner">
                        <span>{note.owner?.name || "Unknown"}</span>
                        <small>{note.owner?.email || "—"}</small>
                      </div>
                    </td>
                    <td>
                      <div className="table-tags">
                        {note.tags?.length > 0 ? (
                          note.tags.slice(0, 3).map((t) => <TagBadge key={t} label={t} />)
                        ) : (
                          <span className="muted-text">—</span>
                        )}
                      </div>
                    </td>
                    <td>{formatDate(note.createdAt)}</td>
                    <td className="align-right">
                      <div className="table-actions">
                        <Link
                          to={`/notes/${note._id}`}
                          className="btn-ghost-sm"
                          title="Inspect note"
                        >
                          <Eye size={15} />
                        </Link>
                        <button
                          type="button"
                          className="btn-ghost-sm danger"
                          onClick={() => setNoteToModerate(note)}
                          title="Moderate / Delete note"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </section>

      {/* Secondary Admin Insights: Recent Users & Top Tags */}
      {stats && (
        <div className="admin-secondary-grid">
          <section className="admin-panel-card">
            <h3>Recent Registered Users</h3>
            <div className="recent-users-list">
              {stats.recentUsers?.map((u) => (
                <div key={u._id} className="recent-user-item">
                  <div>
                    <strong>{u.name}</strong>
                    <small>{u.email}</small>
                  </div>
                  <span className={`role-pill ${u.role}`}>{u.role}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-panel-card">
            <h3>Most Used Tags</h3>
            {stats.topTags?.length > 0 ? (
              <div className="top-tags-list">
                {stats.topTags.map((item) => (
                  <div key={item.tag} className="top-tag-row">
                    <TagBadge label={item.tag} />
                    <span className="top-tag-count">
                      {item.count} {item.count === 1 ? "note" : "notes"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-text">No tags have been added yet.</p>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(noteToModerate)}
        title="Moderate & Delete Note?"
        message={`As an administrator, you are about to permanently remove "${noteToModerate?.title || ""}" owned by ${noteToModerate?.owner?.name || "this user"}.`}
        confirmLabel="Remove Note"
        loading={deleting}
        onConfirm={handleModerateDelete}
        onCancel={() => setNoteToModerate(null)}
      />
    </div>
  );
}
