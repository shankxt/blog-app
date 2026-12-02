import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
import StatusBanner from "./StatusBanner";

export default function Layout() {
  const { sessionNotice, clearSessionNotice } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-ink focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink"
      >
        Skip to main content
      </a>

      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 outline-none sm:px-6 lg:px-8 lg:py-10"
      >
        {sessionNotice && (
          <StatusBanner
            tone="warning"
            message={sessionNotice}
            onDismiss={clearSessionNotice}
            className="mb-6"
          />
        )}
        <Outlet />
      </main>

      <footer className="border-t border-hairline bg-canvas py-6">
        <div className="mx-auto flex max-w-[1120px] flex-col justify-between gap-2 px-4 font-mono text-xs text-muted sm:flex-row sm:px-6 lg:px-8">
          <span>The Daily Folio · MERN Editorial Platform</span>
          <span>Public feed reflects dispatches from the latest 24 hours</span>
        </div>
      </footer>
    </div>
  );
}
