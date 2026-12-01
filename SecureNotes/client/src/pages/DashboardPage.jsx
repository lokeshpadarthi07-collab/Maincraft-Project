import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  FileText,
  Tags,
  Clock,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useDebounce } from "../hooks/useDebounce";
import { noteService } from "../services/noteService";
import { extractErrorMessage } from "../services/api";
import NoteCard from "../components/NoteCard";
import NoteSkeleton from "../components/NoteSkeleton";
import EmptyState from "../components/EmptyState";
import Pagination from "../components/Pagination";
import TagBadge from "../components/TagBadge";
import ConfirmDialog from "../components/ConfirmDialog";

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [notes, setNotes] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 9,
    totalNotes: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 350);
  const [selectedTag, setSelectedTag] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState("grid");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await noteService.getNotes({
        search: debouncedSearch,
        tag: selectedTag,
        sort: sortBy,
        page,
        limit: 9,
      });

      setNotes(data.notes || []);
      setAvailableTags(data.availableTags || []);
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load your notes."));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedTag, sortBy, page]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedTag, sortBy]);

  const handleConfirmDelete = async () => {
    if (!noteToDelete) return;
    try {
      setDeleting(true);
      await noteService.deleteNote(noteToDelete._id);
      toast.success("Note deleted permanently.");
      setNoteToDelete(null);

      // If deleting the last item on a page > 1, step back one page
      if (notes.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchNotes();
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to delete note."));
    } finally {
      setDeleting(false);
    }
  };

  const handleTagToggle = (tag) => {
    setSelectedTag((current) => (current === tag ? "" : tag));
  };

  const clearFilters = () => {
    setSearchInput("");
    setSelectedTag("");
    setSortBy("newest");
    setPage(1);
  };

  const hasActiveFilters = Boolean(searchInput.trim() || selectedTag);
  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="dashboard-page">
      {/* Greeting Header */}
      <div className="page-header">
        <div>
          <h1>Hello, {firstName}</h1>
          <p className="page-subtitle">
            Manage, search, and organize your private notes in one secure place.
          </p>
        </div>
        <Link to="/notes/new" className="btn btn-primary">
          <Plus size={18} />
          <span>Create Note</span>
        </Link>
      </div>

      {/* Stats Summary Row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon indigo">
            <FileText size={20} />
          </div>
          <div>
            <span className="stat-label">
              {hasActiveFilters ? "Matching Notes" : "Total Notes"}
            </span>
            <strong className="stat-value">{pagination.totalNotes}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <Tags size={20} />
          </div>
          <div>
            <span className="stat-label">Unique Tags</span>
            <strong className="stat-value">{availableTags.length}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon sky">
            <Clock size={20} />
          </div>
          <div>
            <span className="stat-label">Current View</span>
            <strong className="stat-value">
              Page {pagination.currentPage}/{pagination.totalPages}
            </strong>
          </div>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="toolbar-card">
        <div className="toolbar-top">
          <div className="search-field">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              placeholder="Search notes by title, content, or tag..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search notes"
            />
            {searchInput && (
              <button
                type="button"
                className="clear-input-btn"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="toolbar-controls">
            <select
              className="select-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort notes"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="updated">Recently updated</option>
            </select>

            <div className="view-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={`toggle-btn ${viewMode === "grid" ? "active" : ""}`}
                onClick={() => setViewMode("grid")}
                title="Grid view"
                aria-label="Grid view"
              >
                <LayoutGrid size={17} />
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === "list" ? "active" : ""}`}
                onClick={() => setViewMode("list")}
                title="List view"
                aria-label="List view"
              >
                <List size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* Tag Filter Strip */}
        {availableTags.length > 0 && (
          <div className="tag-filter-row">
            <span className="filter-label">Filter by tag:</span>
            <button
              type="button"
              className={`tag-pill-reset ${selectedTag === "" ? "active" : ""}`}
              onClick={() => setSelectedTag("")}
            >
              All
            </button>
            {availableTags.map((tag) => (
              <TagBadge
                key={tag}
                label={tag}
                active={selectedTag === tag}
                onClick={handleTagToggle}
              />
            ))}
          </div>
        )}
      </div>

      {/* Main Notes Section */}
      {loading ? (
        <NoteSkeleton count={6} viewMode={viewMode} />
      ) : error ? (
        <div className="error-panel">
          <AlertCircle size={32} />
          <h3>Unable to load notes</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-secondary" onClick={fetchNotes}>
            <RefreshCw size={15} />
            <span>Retry</span>
          </button>
        </div>
      ) : notes.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? "No matching notes found" : "Your workspace is empty"}
          description={
            hasActiveFilters
              ? "Try adjusting your search keywords or clearing your active tag filter."
              : "Create your first secure note to capture ideas, checklists, or documentation."
          }
          action={
            hasActiveFilters ? (
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear Filters
              </button>
            ) : (
              <Link to="/notes/new" className="btn btn-primary">
                <Plus size={16} />
                <span>Create Your First Note</span>
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className={viewMode === "grid" ? "notes-grid" : "notes-list"}>
            {notes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                viewMode={viewMode}
                onTagClick={handleTagToggle}
                onDeleteRequest={setNoteToDelete}
              />
            ))}
          </div>

          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(noteToDelete)}
        title="Delete Note?"
        message={`Are you sure you want to permanently delete "${noteToDelete?.title || ""}"? This action cannot be undone.`}
        confirmLabel="Delete Note"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setNoteToDelete(null)}
      />
    </div>
  );
}
