export default function NoteSkeleton({ count = 6, viewMode = "grid" }) {
  return (
    <div className={viewMode === "grid" ? "notes-grid" : "notes-list"}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="note-card skeleton-card">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
          <div className="skeleton-tags">
            <span className="skeleton skeleton-pill" />
            <span className="skeleton skeleton-pill" />
          </div>
        </div>
      ))}
    </div>
  );
}
