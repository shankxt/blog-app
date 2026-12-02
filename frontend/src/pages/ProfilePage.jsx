import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/formatters";

export default function ProfilePage() {
  const { user, isAdmin, refreshSession, logout } = useAuth();
  const navigate = useNavigate();

  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleRefresh = async () => {
    setRefreshing(true);
    setStatusMessage("");
    try {
      const updated = await refreshSession();
      if (updated) {
        setStatusMessage("Session verified with the server.");
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
      navigate("/login");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <section aria-labelledby="profile-heading" className="mx-auto max-w-[720px]">
      <div className="border-b-2 border-ink pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          Account & Session
        </p>
        <h1 id="profile-heading" className="mt-2 font-serif text-4xl font-semibold text-ink">
          Your Account & Session
        </h1>
      </div>

      {statusMessage && (
        <StatusBanner
          tone="success"
          message={statusMessage}
          onDismiss={() => setStatusMessage("")}
          className="mt-6"
        />
      )}

      <div className="mt-6 border border-hairline bg-surface p-6">
        <dl className="divide-y divide-hairline">
          <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Username</dt>
            <dd className="text-sm font-medium text-ink">{user?.username || "—"}</dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Email</dt>
            <dd className="font-mono text-sm text-ink break-all">{user?.email || "—"}</dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Assigned Role</dt>
            <dd>
              <span
                className={`inline-block border px-2.5 py-0.5 font-mono text-xs font-medium uppercase ${
                  isAdmin
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-success/40 bg-success/10 text-success"
                }`}
              >
                {user?.role || "user"}
              </span>
            </dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Session Issued</dt>
            <dd className="font-mono text-sm text-ink">{formatDate(user?.iat, true)}</dd>
          </div>
          <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center">
            <dt className="font-mono text-xs uppercase tracking-wider text-muted">Session Expires</dt>
            <dd className="font-mono text-sm text-ink">{formatDate(user?.exp, true)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-hairline pt-5">
          <Link
            to="/my-blogs"
            className="inline-flex min-h-[44px] items-center bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover"
          >
            View My Blogs
          </Link>
          <Link
            to="/write"
            className="inline-flex min-h-[44px] items-center border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-ink"
          >
            Write an Article
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex min-h-[44px] items-center border border-ink bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-ink/90"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            disabled={refreshing}
            onClick={handleRefresh}
            className="min-h-[44px] border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-ink disabled:opacity-50"
          >
            {refreshing ? "Checking…" : "Refresh Session"}
          </button>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="min-h-[44px] border border-danger/40 bg-surface px-4 py-2 text-sm font-medium text-danger hover:bg-danger hover:text-white disabled:opacity-50"
          >
            {signingOut ? "Signing out…" : "Sign Out"}
          </button>
        </div>
      </div>
    </section>
  );
}
