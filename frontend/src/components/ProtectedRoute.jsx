import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FeedSkeleton } from "./LoadingSkeleton";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { loading, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-[720px] py-8">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">
          Checking session…
        </p>
        <FeedSkeleton rows={2} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <section className="mx-auto max-w-[640px] border border-hairline bg-surface p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-danger">
          403 · Access Restricted
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
          Administrator privileges required
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Your current account does not have the <code className="font-mono text-ink">admin</code>{" "}
          role required to open this dashboard.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center border border-ink bg-ink px-5 py-2 text-sm font-medium text-white hover:bg-ink/90"
          >
            Return to Feed
          </Link>
        </div>
      </section>
    );
  }

  return children;
}
