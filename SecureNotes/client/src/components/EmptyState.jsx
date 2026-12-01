import { FileText } from "lucide-react";

export default function EmptyState({
  icon: Icon = FileText,
  title = "No notes found",
  description = "Create your first note to get started.",
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={32} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
