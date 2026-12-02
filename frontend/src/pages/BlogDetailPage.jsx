import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { deleteBlog, getSingleBlog } from "../api/blogApi";
import { addComment, deleteComment } from "../api/commentApi";
import { extractEntityId, formatAuthorLabel } from "../api/normalizers";
import ConfirmDialog from "../components/ConfirmDialog";
import { ArticleSkeleton } from "../components/LoadingSkeleton";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { estimateReadingMinutes, formatDate } from "../utils/formatters";
import { isSafeImageUrl, validateCommentInput } from "../utils/validation";

export default function BlogDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);

  const [bannerMessage, setBannerMessage] = useState(
    location.state?.successMessage || "",
  );
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentSubmitError, setCommentSubmitError] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [confirmBlogDelete, setConfirmBlogDelete] = useState(false);
  const [deletingBlog, setDeletingBlog] = useState(false);
  const [deleteBlogError, setDeleteBlogError] = useState("");

  const [commentToDelete, setCommentToDelete] = useState(null);
  const [deletingComment, setDeletingComment] = useState(false);
  const [deleteCommentError, setDeleteCommentError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setNotFound(false);
    setImgBroken(false);
    setBannerMessage(location.state?.successMessage || "");

    getSingleBlog(id, controller.signal)
      .then((data) => {
        setBlog(data.blog || null);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        if (err?.status === 400 || err?.status === 404) {
          setNotFound(true);
          setError(err.message);
        } else {
          setError(err?.message || "Could not load this article.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const handleConfirmDeleteBlog = async () => {
    setDeletingBlog(true);
    setDeleteBlogError("");
    try {
      await deleteBlog(id);
      setConfirmBlogDelete(false);
      navigate("/my-blogs", {
        replace: true,
        state: { successMessage: "Article deleted successfully." },
      });
    } catch (err) {
      setDeleteBlogError(err?.message || "Failed to delete article.");
    } finally {
      setDeletingBlog(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();
    const validationErr = validateCommentInput(commentText);
    if (validationErr) {
      setCommentError(validationErr);
      return;
    }

    setCommentError("");
    setCommentSubmitError("");
    setSubmittingComment(true);

    try {
      const data = await addComment(id, commentText);
      if (data?.comment) {
        setBlog((prev) =>
          prev
            ? {
                ...prev,
                comments: [...(prev.comments || []), data.comment],
              }
            : prev,
        );
      } else {
        setReloadKey((k) => k + 1);
      }
      setCommentText("");
      setBannerMessage("Comment posted.");
    } catch (err) {
      setCommentSubmitError(err?.message || "Could not post comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleConfirmDeleteComment = async () => {
    if (!commentToDelete) return;
    setDeletingComment(true);
    setDeleteCommentError("");

    try {
      await deleteComment(id, commentToDelete._id);
      setBlog((prev) =>
        prev
          ? {
              ...prev,
              comments: (prev.comments || []).filter(
                (c) => String(c._id) !== String(commentToDelete._id),
              ),
            }
          : prev,
      );
      setCommentToDelete(null);
      setBannerMessage("Comment deleted.");
    } catch (err) {
      setDeleteCommentError(err?.message || "Could not delete comment.");
    } finally {
      setDeletingComment(false);
    }
  };

  if (loading) {
    return <ArticleSkeleton />;
  }

  if (notFound) {
    return (
      <section className="mx-auto max-w-[640px] border border-hairline bg-surface p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">
          Article Unavailable
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
          We couldn’t find this article
        </h1>
        <p className="mt-3 text-sm text-muted">
          {error || "The article may have been removed or the link may be invalid."}
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center bg-ink px-5 py-2 text-sm font-medium text-white hover:bg-ink/90"
          >
            Back to Feed
          </Link>
        </div>
      </section>
    );
  }

  if (error || !blog) {
    return (
      <div className="mx-auto max-w-[720px]">
        <StatusBanner
          tone="error"
          message={error || "Failed to load article."}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      </div>
    );
  }

  const authorId = extractEntityId(blog.author);
  const isOwner = Boolean(isAuthenticated && user?.userId && authorId === String(user.userId));
  const authorDisplay = formatAuthorLabel(blog.author, user?.userId);
  const hasSafeImage = Boolean(blog.image && isSafeImageUrl(blog.image) && !imgBroken);
  const comments = Array.isArray(blog.comments) ? blog.comments : [];

  return (
    <article className="mx-auto max-w-[720px]">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex min-h-[36px] items-center font-mono text-xs uppercase tracking-wider text-muted hover:text-ink"
        >
          ← Back to Feed
        </Link>
      </div>

      {bannerMessage && (
        <StatusBanner
          tone="success"
          message={bannerMessage}
          onDismiss={() => setBannerMessage("")}
          className="mb-6"
        />
      )}

      {deleteBlogError && (
        <StatusBanner
          tone="error"
          message={deleteBlogError}
          onDismiss={() => setDeleteBlogError("")}
          className="mb-6"
        />
      )}

      <header className="border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
          <span>By {authorDisplay}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={blog.createdAt}>{formatDate(blog.createdAt, true)}</time>
          <span aria-hidden="true">·</span>
          <span>{estimateReadingMinutes(blog.content)} min read</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
          {blog.title}
        </h1>

        {isOwner && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to={`/blogs/${blog._id}/edit`}
              className="inline-flex min-h-[40px] items-center border border-hairline bg-surface px-4 py-1.5 text-sm font-medium text-ink hover:border-ink"
            >
              Edit Article
            </Link>
            <button
              type="button"
              onClick={() => setConfirmBlogDelete(true)}
              className="inline-flex min-h-[40px] items-center border border-danger/50 bg-surface px-4 py-1.5 text-sm font-medium text-danger hover:bg-danger hover:text-white"
            >
              Delete Article
            </button>
          </div>
        )}
      </header>

      {hasSafeImage && (
        <figure className="my-8 border border-hairline bg-subtle">
          <img
            src={blog.image}
            alt={blog.title}
            onError={() => setImgBroken(true)}
            className="max-h-[460px] w-full object-cover"
          />
        </figure>
      )}

      <div className="my-8 max-w-[65ch] whitespace-pre-line font-sans text-[17px] leading-[1.75] text-ink">
        {blog.content}
      </div>

      <section
        id="comments"
        aria-labelledby="comments-heading"
        className="mt-12 border-t-2 border-ink pt-8"
      >
        <div className="flex items-baseline justify-between">
          <h2 id="comments-heading" className="font-serif text-2xl font-semibold text-ink">
            Reader Comments ({comments.length})
          </h2>
        </div>

        {isAuthenticated ? (
          <form onSubmit={handleAddComment} noValidate className="mt-5 border border-hairline bg-surface p-5">
            <label htmlFor="comment-input" className="block text-sm font-medium text-ink">
              Add a comment
            </label>
            <textarea
              id="comment-input"
              rows={3}
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                if (commentError) setCommentError("");
              }}
              aria-invalid={Boolean(commentError)}
              aria-describedby={commentError ? "comment-field-error" : undefined}
              placeholder="Share a thoughtful response…"
              className="mt-2 w-full border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
            />
            {commentError && (
              <p id="comment-field-error" className="mt-1.5 text-xs font-medium text-danger">
                {commentError}
              </p>
            )}
            {commentSubmitError && (
              <StatusBanner
                tone="error"
                message={commentSubmitError}
                className="mt-3"
              />
            )}
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={submittingComment}
                className="min-h-[44px] bg-accent px-5 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submittingComment ? "Posting…" : "Post Comment"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 border border-hairline bg-surface p-5 text-sm text-muted">
            <Link
              to="/login"
              state={{ from: location }}
              className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
            >
              Sign in
            </Link>{" "}
            to join the discussion and leave a comment.
          </div>
        )}

        {deleteCommentError && (
          <StatusBanner
            tone="error"
            message={deleteCommentError}
            onDismiss={() => setDeleteCommentError("")}
            className="mt-4"
          />
        )}

        {comments.length === 0 ? (
          <p className="mt-6 border-t border-hairline py-6 text-sm text-muted">
            No comments yet. Be the first reader to respond.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-hairline border-t border-hairline">
            {comments.map((comment) => {
              const commentUserId = extractEntityId(comment.user);
              const canDeleteComment = Boolean(
                isAuthenticated && user?.userId && commentUserId === String(user.userId),
              );

              return (
                <li key={comment._id} className="py-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted">
                      <span className="font-medium text-ink">
                        {formatAuthorLabel(comment.user, user?.userId)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={comment.createdAt}>
                        {formatDate(comment.createdAt, true)}
                      </time>
                    </div>
                    {canDeleteComment && (
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteCommentError("");
                          setCommentToDelete(comment);
                        }}
                        className="min-h-[36px] border border-danger/40 px-3 py-1 text-xs font-medium text-danger hover:bg-danger hover:text-white"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">
                    {comment.text}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={confirmBlogDelete}
        title="Delete this article?"
        description={`"${blog.title}" and all of its comments will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete Article"
        busyLabel="Deleting…"
        busy={deletingBlog}
        onConfirm={handleConfirmDeleteBlog}
        onCancel={() => setConfirmBlogDelete(false)}
      />

      <ConfirmDialog
        open={Boolean(commentToDelete)}
        title="Delete your comment?"
        description="This comment will be permanently removed from the article."
        confirmLabel="Delete Comment"
        busyLabel="Deleting…"
        busy={deletingComment}
        onConfirm={handleConfirmDeleteComment}
        onCancel={() => setCommentToDelete(null)}
      />
    </article>
  );
}
