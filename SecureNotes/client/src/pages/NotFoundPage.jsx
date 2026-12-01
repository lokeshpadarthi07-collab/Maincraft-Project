import { Link } from "react-router-dom";
import { FileQuestion, ArrowLeft } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="auth-page">
      <div className="not-found-card">
        <div className="empty-state-icon">
          <FileQuestion size={36} />
        </div>
        <h1>404 — Page Not Found</h1>
        <p>The page you are looking for does not exist or has been moved.</p>
        <Link
          to={isAuthenticated ? "/dashboard" : "/"}
          className="btn btn-primary"
        >
          <ArrowLeft size={16} />
          <span>{isAuthenticated ? "Back to Dashboard" : "Back to Home"}</span>
        </Link>
      </div>
    </div>
  );
}
