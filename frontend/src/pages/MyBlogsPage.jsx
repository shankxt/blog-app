import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { deleteBlog, getMyBlogs } from "../api/blogApi";
import BlogListItem from "../components/BlogListItem";
import ConfirmDialog from "../components/ConfirmDialog";
import { FeedSkeleton } from "../components/LoadingSkeleton";
import Pagination from "../components/Pagination";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";

export default function MyBlogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageParam = Number(searchParams.get("page") ?? 1);
  const currentPage = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;

  const { user } = useAuth();
  const location = useLocation();

  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bannerMessage, setBannerMessage] = useState(
    location.state?.successMessage || "",
  );
  const [reloadKey, setReloadKey] = useState(0);

  const [blogToDelete, setBlogToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (searchParams.get("page") !== null && (!Number.isInteger(pageParam) || pageParam < 1)) {
      setSearchParams({ page: "1" }, { replace: true });
    }
  }, [pageParam, searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    getMyBlogs(currentPage, controller.signal)
      .then((data) => {
        setBlogs(data.blogs);
        setPagination(data.pagination);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Could not load your blogs.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [currentPage, reloadKey]);

  const handlePageChange = (nextPage) => {
    setSearchParams({ page: String(nextPage) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = async () => {
    if (!blogToDelete) return;
    setDeleting(true);
    setDeleteError("");

    try {
      await deleteBlog(blogToDelete._id);
      const deletedTitle = blogToDelete.title;
      const shouldStepBack = blogs.length === 1 && currentPage > 1;
      setBlogToDelete(null);
      setBannerMessage(`Deleted "${deletedTitle}".`);

      if (shouldStepBack) {
        setSearchParams({ page: String(currentPage - 1) });
      } else {
        setReloadKey((k) => k + 1);
      }
    } catch (err) {
      setDeleteError(err?.message || "Failed to delete article.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section aria-labelledby="my-blogs-heading" className="mx-auto max-w-[820px]">
      <div className="border-b-2 border-ink pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          Author Archive
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 id="my-blogs-heading" className="font-serif text-4xl font-semibold text-ink">
              My Blogs
            </h1>
            <p className="mt-2 text-sm text-muted">
              All articles you have published across all dates, including posts older than 24 hours.
            </p>
          </div>
          <Link
            to="/write"
            className="inline-flex min-h-[44px] shrink-0 items-center bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover"
          >
            New Article
          </Link>
        </div>
      </div>

      {bannerMessage && (
        <StatusBanner
          tone="success"
          message={bannerMessage}
          onDismiss={() => setBannerMessage("")}
          className="mt-6"
        />
      )}

      {deleteError && (
        <StatusBanner
          tone="error"
          message={deleteError}
          onDismiss={() => setDeleteError("")}
          className="mt-6"
        />
      )}

      {error && (
        <StatusBanner
          tone="error"
          message={error}
          onRetry={() => setReloadKey((k) => k + 1)}
          className="mt-6"
        />
      )}

      {loading ? (
        <FeedSkeleton rows={4} />
      ) : !error && blogs.length === 0 ? (
        <div className="mt-8 border border-hairline bg-surface p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            {pagination?.isOutOfRange ? "Out of Range" : "Empty Archive"}
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">
            {pagination?.isOutOfRange
              ? `No articles on page ${currentPage}`
              : "You haven’t published any articles yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            {pagination?.isOutOfRange
              ? "Return to page 1 to view your published articles."
              : "Start your first dispatch and share it with the community."}
          </p>
          <div className="mt-6">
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
                to="/write"
                className="inline-flex min-h-[44px] items-center bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover"
              >
                Write Your First Article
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
              showOwnerActions
              onDeleteRequest={(target) => {
                setDeleteError("");
                setBlogToDelete(target);
              }}
            />
          ))}
        </div>
      )}

      {!loading && !error && (
        <Pagination
          pagination={pagination}
          onPageChange={handlePageChange}
          itemLabel="your articles"
        />
      )}

      <ConfirmDialog
        open={Boolean(blogToDelete)}
        title="Delete this article?"
        description={`"${blogToDelete?.title || ""}" and its comments will be permanently removed.`}
        confirmLabel="Delete Article"
        busyLabel="Deleting…"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBlogToDelete(null)}
      />
    </section>
  );
}
