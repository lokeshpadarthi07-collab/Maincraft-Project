import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Shield,
  Calendar,
  FileText,
  Tags,
  Save,
  Lock,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { userService } from "../services/userService";
import { extractErrorMessage } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { formatDate, getInitials } from "../utils/formatDate";
import { isValidEmail } from "../utils/validators";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { toast } = useToast();

  const [stats, setStats] = useState({ totalNotes: 0, totalTags: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    let mounted = true;
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await userService.getProfile();
        if (mounted) {
          if (data.user) {
            setName(data.user.name);
            setEmail(data.user.email);
            updateUser(data.user);
          }
          if (data.stats) {
            setStats(data.stats);
          }
        }
      } catch (err) {
        if (mounted) {
          setError(extractErrorMessage(err, "Failed to load profile."));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProfile();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (newPassword) {
      if (!currentPassword) {
        setError("Enter your current password to set a new password.");
        return;
      }
      if (newPassword.length < 6 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
        setError("New password must be at least 6 characters with letters and numbers.");
        return;
      }
    }

    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        email: email.trim(),
      };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const data = await userService.updateProfile(payload);
      if (data.user) {
        updateUser(data.user);
      }
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Profile updated successfully.");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to update profile."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="editor-card loading-center">
          <Loader2 size={28} className="spin" />
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <h1>Account Profile</h1>
          <p className="page-subtitle">
            Manage your personal information and security credentials.
          </p>
        </div>
      </div>

      <div className="profile-grid">
        {/* Account Overview Card */}
        <section className="profile-summary-card">
          <div className="avatar-circle lg">{getInitials(user?.name)}</div>
          <h2>{user?.name}</h2>
          <p className="profile-email">{user?.email}</p>
          <span className={`role-pill ${user?.role}`}>
            <Shield size={13} />
            {user?.role === "admin" ? "Administrator" : "Standard User"}
          </span>

          <div className="profile-stats-list">
            <div className="profile-stat-row">
              <span>
                <FileText size={15} /> Total Notes
              </span>
              <strong>{stats.totalNotes}</strong>
            </div>
            <div className="profile-stat-row">
              <span>
                <Tags size={15} /> Active Tags
              </span>
              <strong>{stats.totalTags}</strong>
            </div>
            <div className="profile-stat-row">
              <span>
                <Calendar size={15} /> Member Since
              </span>
              <strong>{formatDate(user?.createdAt)}</strong>
            </div>
          </div>
        </section>

        {/* Edit Profile Form */}
        <section className="editor-card">
          <h3 className="card-section-title">Edit Profile Details</h3>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="profile-name">Full Name</label>
              <div className="input-with-icon">
                <User size={17} className="input-icon" />
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="profile-email">Email Address</label>
              <div className="input-with-icon">
                <Mail size={17} className="input-icon" />
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>

            <hr className="form-divider" />
            <h4 className="subsection-title">Change Password (Optional)</h4>

            <div className="form-group">
              <label htmlFor="current-password">Current Password</label>
              <div className="input-with-icon">
                <Lock size={17} className="input-icon" />
                <input
                  id="current-password"
                  type="password"
                  placeholder="Enter current password to confirm changes"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="new-password">New Password</label>
              <div className="input-with-icon">
                <Lock size={17} className="input-icon" />
                <input
                  id="new-password"
                  type="password"
                  placeholder="Leave blank to keep current password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="editor-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 size={17} className="spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    <span>Update Profile</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
