import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { validateLoginForm } from "../utils/validation";

export default function LoginPage() {
  const { isAuthenticated, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname}${from.search || ""}` : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateLoginForm({ email, password });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setSubmitting(true);

    try {
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSubmitError(err?.message || "Sign in failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="login-heading" className="mx-auto max-w-[460px] border border-hairline bg-surface p-6 sm:p-8">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
        Reader & Author Access
      </p>
      <h1 id="login-heading" className="mt-2 font-serif text-3xl font-semibold text-ink">
        Sign In
      </h1>
      <p className="mt-2 text-sm text-muted">
        Enter your credentials to publish articles, comment, and manage your posts.
      </p>

      {location.state?.registeredMessage && (
        <StatusBanner
          tone="success"
          message={location.state.registeredMessage}
          className="mt-5"
        />
      )}

      {submitError && (
        <StatusBanner tone="error" message={submitError} className="mt-5" />
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-ink">
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            className="mt-1.5 min-h-[44px] w-full border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
            placeholder="name@example.com"
          />
          {fieldErrors.email && (
            <p id="login-email-error" className="mt-1 text-xs font-medium text-danger">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-ink">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
            className="mt-1.5 min-h-[44px] w-full border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
          />
          {fieldErrors.password && (
            <p id="login-password-error" className="mt-1 text-xs font-medium text-danger">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] w-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Signing in…" : "Sign In"}
        </button>
      </form>

      <p className="mt-6 border-t border-hairline pt-4 text-sm text-muted">
        New here?{" "}
        <Link to="/register" className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover">
          Create an account
        </Link>
      </p>
    </section>
  );
}
