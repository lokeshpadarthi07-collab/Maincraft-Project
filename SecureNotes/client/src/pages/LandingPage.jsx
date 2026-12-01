import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Lock,
  Search,
  Tags,
  Users,
  Sparkles,
  ArrowRight,
  KeyRound,
  FileCheck2,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="landing-page">
      {/* Top Navbar */}
      <header className="landing-nav">
        <div className="landing-container landing-nav-inner">
          <Link to="/" className="brand-link">
            <span className="brand-mark">
              <ShieldCheck size={20} />
            </span>
            <span className="brand-name">SecureNotes</span>
          </Link>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={isDark ? "Light mode" : "Dark mode"}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary">
                <span>Open Dashboard</span>
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="landing-container hero-grid">
          <div className="hero-copy">
            <div className="hero-pill">
              <Sparkles size={14} />
              <span>MERN Stack • JWT Auth • Role-Based Security</span>
            </div>
            <h1>
              Your private notes, organized and{" "}
              <span className="text-gradient">protected by design.</span>
            </h1>
            <p className="hero-lead">
              SecureNotes gives every user an isolated, searchable workspace backed by
              MongoDB, bcrypt password hashing, JWT authentication, and strict server-side
              ownership verification.
            </p>
            <div className="hero-cta-group">
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="btn btn-primary btn-lg"
              >
                <span>{isAuthenticated ? "Go to My Notes" : "Create Free Account"}</span>
                <ArrowRight size={18} />
              </Link>
              {!isAuthenticated && (
                <Link to="/login" className="btn btn-secondary btn-lg">
                  Sign in to Workspace
                </Link>
              )}
            </div>
            <div className="hero-trust-row">
              <span>
                <KeyRound size={15} /> JWT Protected APIs
              </span>
              <span>
                <Lock size={15} /> Bcrypt Hashed Passwords
              </span>
              <span>
                <Users size={15} /> Strict User Isolation
              </span>
            </div>
          </div>

          {/* Visual Preview Card */}
          <div className="hero-preview">
            <div className="preview-window">
              <div className="preview-window-bar">
                <span className="dot red" />
                <span className="dot yellow" />
                <span className="dot green" />
                <span className="preview-url">securenotes.app/dashboard</span>
              </div>
              <div className="preview-body">
                <div className="preview-search">
                  <Search size={14} />
                  <span>Search notes by title, content, or tag...</span>
                </div>
                <div className="preview-cards">
                  <div className="preview-note">
                    <div className="preview-note-head">
                      <strong>System Architecture Notes</strong>
                      <span className="preview-tag">#Backend</span>
                    </div>
                    <p>
                      Verify JWT signature on every private route and enforce ownership checks
                      against req.user._id before reading or mutating records.
                    </p>
                  </div>
                  <div className="preview-note">
                    <div className="preview-note-head">
                      <strong>React Router &amp; Axios Setup</strong>
                      <span className="preview-tag">#Frontend</span>
                    </div>
                    <p>
                      Attach Bearer tokens via Axios interceptors and automatically clear state
                      when tokens expire.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-section">
        <div className="landing-container">
          <div className="section-heading">
            <span className="section-eyebrow">BUILT FOR PRODUCTIVITY</span>
            <h2>Everything you need to capture and find ideas fast</h2>
            <p>
              Clean workflows with instant search, structured tag filtering, pagination, and
              distraction-free editing.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FileCheck2 size={22} />
              </div>
              <h3>Full CRUD Workspace</h3>
              <p>
                Create, view, edit, and delete notes with real-time validation, word counts, and
                confirmation dialogs to prevent accidental loss.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Search size={22} />
              </div>
              <h3>Instant Search &amp; Pagination</h3>
              <p>
                Query across titles, body content, and tags with MongoDB-backed pagination and
                newest/oldest sorting.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Tags size={22} />
              </div>
              <h3>Multi-Tag Organization</h3>
              <p>
                Attach custom tags to any note and filter your entire workspace with a single
                click.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Users size={22} />
              </div>
              <h3>Admin Moderation Panel</h3>
              <p>
                Role-based admin dashboard showing live user counts, note volume, top tags, and
                centralized moderation controls.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Highlights */}
      <section className="landing-section security-band">
        <div className="landing-container">
          <div className="security-card">
            <div className="security-card-copy">
              <span className="section-eyebrow">SECURITY ARCHITECTURE</span>
              <h2>Defense in depth on every request</h2>
              <p>
                Frontend UI checks are only for convenience. Every permission, ownership check,
                input constraint, and rate limit is strictly enforced in Express middleware.
              </p>
              <ul className="security-list">
                <li>
                  <ShieldCheck size={17} />
                  <span>Salted bcrypt password hashing — plain-text passwords are never stored</span>
                </li>
                <li>
                  <ShieldCheck size={17} />
                  <span>Signed JWT tokens with expiration and automatic 401 session handling</span>
                </li>
                <li>
                  <ShieldCheck size={17} />
                  <span>Per-note owner verification blocking unauthorized ID tampering</span>
                </li>
                <li>
                  <ShieldCheck size={17} />
                  <span>Helmet headers, CORS restrictions, and auth endpoint rate limiting</span>
                </li>
              </ul>
            </div>
            <div className="security-cta-box">
              <h3>Ready to organize your notes securely?</h3>
              <p>Create your account in seconds and start managing your private notes.</p>
              <Link
                to={isAuthenticated ? "/dashboard" : "/register"}
                className="btn btn-primary btn-lg full-width"
              >
                {isAuthenticated ? "Open Your Dashboard" : "Create Account Now"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="brand-link">
            <span className="brand-mark sm">
              <ShieldCheck size={16} />
            </span>
            <span className="brand-name">SecureNotes</span>
          </div>
          <p>
            MERN Stack Internship Project — Task 4 (JWT Auth) &amp; Task 5 (Multi-User Notes)
          </p>
        </div>
      </footer>
    </div>
  );
}
