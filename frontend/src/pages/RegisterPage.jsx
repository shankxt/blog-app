import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { validateRegisterForm } from "../utils/validation";

export default function RegisterPage() {
  const { isAuthenticated, loading, register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateRegisterForm({ username, email, password });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setSubmitting(true);

    try {
      await register({ username, email, password });
      navigate("/login", {
        replace: true,
        state: {
          registeredMessage: "Registration complete. Please sign in with your new account.",
        },
      });
    } catch (err) {
      setSubmitError(err?.message || "Could not create account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="register-heading" className="mx-auto max-w-[460px] border border-hairline bg-surface p-6 sm:p-8">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
        New Membership
      </p>
      <h1 id="register-heading" className="mt-2 font-serif text-3xl font-semibold text-ink">
        Create Account
      </h1>
      <p className="mt-2 text-sm text-muted">
        Register to publish dispatches and comment on articles.
      </p>

      {submitError && (
        <StatusBanner tone="error" message={submitError} className="mt-5" />
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label htmlFor="register-username" className="block text-sm font-medium text-ink">
            Username
          </label>
          <input
            id="register-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (fieldErrors.username) setFieldErrors((prev) => ({ ...prev, username: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.username)}
            aria-describedby={fieldErrors.username ? "register-username-error" : undefined}
            className="mt-1.5 min-h-[44px] w-full border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
            placeholder="Jane Doe"
          />
          {fieldErrors.username && (
            <p id="register-username-error" className="mt-1 text-xs font-medium text-danger">
              {fieldErrors.username}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-email" className="block text-sm font-medium text-ink">
            Email Address
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
            className="mt-1.5 min-h-[44px] w-full border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
            placeholder="name@example.com"
          />
          {fieldErrors.email && (
            <p id="register-email-error" className="mt-1 text-xs font-medium text-danger">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-password" className="block text-sm font-medium text-ink">
            Password
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "register-password-error" : "register-password-hint"}
            className="mt-1.5 min-h-[44px] w-full border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
          />
          <p id="register-password-hint" className="mt-1 text-xs text-muted">
            Minimum 6 characters. Cannot be only spaces.
          </p>
          {fieldErrors.password && (
            <p id="register-password-error" className="mt-1 text-xs font-medium text-danger">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] w-full bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Creating account…" : "Create Account"}
        </button>
      </form>

      <p className="mt-6 border-t border-hairline pt-4 text-sm text-muted">
        Already registered?{" "}
        <Link to="/login" className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover">
          Sign in
        </Link>
      </p>
    </section>
  );
}
