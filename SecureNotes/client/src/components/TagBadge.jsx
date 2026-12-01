import { X } from "lucide-react";

export default function TagBadge({ label, active = false, onClick, onRemove }) {
  const isClickable = typeof onClick === "function";

  return (
    <span
      className={`tag-badge ${active ? "active" : ""} ${isClickable ? "clickable" : ""}`}
      onClick={isClickable ? () => onClick(label) : undefined}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(label);
              }
            }
          : undefined
      }
    >
      <span>#{label}</span>
      {onRemove && (
        <button
          type="button"
          className="tag-remove-btn"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(label);
          }}
          aria-label={`Remove tag ${label}`}
        >
          <X size={12} />
        </button>
      )}
    </span>
  );
}
