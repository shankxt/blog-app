import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-[640px] border border-hairline bg-surface p-8">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
        This page does not exist
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        The link you followed may be broken or the page may have moved.
      </p>
      <div className="mt-6">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center bg-ink px-5 py-2 text-sm font-medium text-white hover:bg-ink/90"
        >
          Return to Feed
        </Link>
      </div>
    </section>
  );
}
