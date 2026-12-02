import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function navLinkClass({ isActive }) {
  return `inline-flex min-h-[44px] items-center border-b-2 px-1 text-sm font-medium transition-colors ${
    isActive
      ? "border-accent text-ink"
      : "border-transparent text-muted hover:text-ink"
  }`;
}

export default function Navbar() {
  const { isAuthenticated, isAdmin, logout, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
      setMenuOpen(false);
      navigate("/login");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="border-b border-hairline bg-canvas">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex flex-col leading-none"
          >
            <span className="font-serif text-2xl font-bold tracking-tight text-ink">
              The Daily Folio
            </span>
            <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              Independent Dispatches
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Feed
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/my-blogs" className={navLinkClass}>
                  My Blogs
                </NavLink>
                <NavLink to="/write" className={navLinkClass}>
                  Write
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          {loading ? (
            <span className="font-mono text-xs text-muted">Session…</span>
          ) : isAuthenticated ? (
            <>
              <NavLink to="/profile" className={navLinkClass}>
                Account
              </NavLink>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleLogout}
                className="min-h-[40px] border border-hairline bg-surface px-4 py-1.5 text-sm font-medium text-ink hover:border-ink disabled:opacity-50"
              >
                {signingOut ? "Signing out…" : "Sign Out"}
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Sign In
              </NavLink>
              <Link
                to="/register"
                className="inline-flex min-h-[40px] items-center bg-accent px-4 py-1.5 text-sm font-medium text-white hover:bg-accent-hover"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-hairline bg-surface text-ink md:hidden"
        >
          {menuOpen ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t border-hairline bg-surface px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <NavLink to="/" end onClick={() => setMenuOpen(false)} className={navLinkClass}>
              Feed
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/my-blogs" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  My Blogs
                </NavLink>
                <NavLink to="/write" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Write
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                    Admin
                  </NavLink>
                )}
                <NavLink to="/profile" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Account
                </NavLink>
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={handleLogout}
                  className="mt-2 min-h-[44px] border border-hairline bg-canvas px-4 py-2 text-left text-sm font-medium text-ink"
                >
                  {signingOut ? "Signing out…" : "Sign Out"}
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Sign In
                </NavLink>
                <NavLink to="/register" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Register
                </NavLink>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
