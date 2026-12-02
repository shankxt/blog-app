import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getRecentBlogs } from "../api/blogApi";
import BlogListItem from "../components/BlogListItem";
import { FeedSkeleton } from "../components/LoadingSkeleton";
import Pagination from "../components/Pagination";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = Number(searchParams.get("page") ?? 1);
  const currentPage = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;

  const { user, isAuthenticated } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (searchParams.get("page") !== null && (!Number.isInteger(pageParam) || pageParam < 1)) {
      setSearchParams({ page: "1" }, { replace: true });
    }
  }, [pageParam, searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    getRecentBlogs(currentPage, controller.signal)
      .then((data) => {
        setBlogs(data.blogs);
        setPagination(data.pagination);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Could not load recent blogs.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [currentPage, reloadKey]);

  const handlePageChange = useCallback(
    (nextPage) => {
      setSearchParams({ page: String(nextPage) });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [setSearchParams],
  );

  return (
    <section aria-labelledby="feed-heading" className="mx-auto max-w-[820px]">
      <div className="border-b-2 border-ink pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          24-Hour Edition
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 id="feed-heading" className="font-serif text-4xl font-semibold tracking-tight text-ink">
              Recent Dispatches
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted">
              Stories published within the latest 24 hours. Older articles you have written remain
              available anytime in{" "}
              <Link to="/my-blogs" className="underline decoration-hairline underline-offset-4 hover:text-ink">
                My Blogs
              </Link>
              .
            </p>
          </div>

          {isAuthenticated ? (
            <Link
              to="/write"
              className="inline-flex min-h-[44px] shrink-0 items-center bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover"
            >
              Write an Article
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex min-h-[44px] shrink-0 items-center border border-ink bg-surface px-5 py-2 text-sm font-medium text-ink hover:bg-ink hover:text-white"
            >
              Sign In to Publish
            </Link>
          )}
        </div>
      </div>

      {error && (
        <StatusBanner
          tone="error"
          message={error}
          onRetry={() => setReloadKey((k) => k + 1)}
          className="mt-6"
        />
      )}

      {loading ? (
        <FeedSkeleton rows={5} />
      ) : !error && blogs.length === 0 ? (
        <div className="mt-8 border border-hairline bg-surface p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            {pagination?.isOutOfRange ? "Out of Range" : "No Recent Posts"}
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
            {pagination?.isOutOfRange
              ? `No articles on page ${currentPage}`
              : "No dispatches published in the last 24 hours"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            {pagination?.isOutOfRange
              ? "This page exceeds the available 24-hour feed pages."
              : "Publish a new article to start today’s edition, or review your earlier writing in My Blogs."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {pagination?.isOutOfRange ? (
              <button
                type="button"
                onClick={() => handlePageChange(1)}
                className="min-h-[44px] bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                Return to Page 1
              </button>
            ) : (
              <Link
                to={isAuthenticated ? "/write" : "/register"}
                className="inline-flex min-h-[44px] items-center bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                {isAuthenticated ? "Publish First Article" : "Create an Account"}
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div>
          {blogs.map((blog) => (
            <BlogListItem
              key={blog._id}
              blog={blog}
              currentUserId={user?.userId || ""}
            />
          ))}
        </div>
      )}

      {!loading && !error && (
        <Pagination
          pagination={pagination}
          onPageChange={handlePageChange}
          itemLabel="recent articles"
        />
      )}
    </section>
  );
}
