import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createBlog, getSingleBlog, updateBlog } from "../api/blogApi";
import { extractEntityId } from "../api/normalizers";
import { ArticleSkeleton } from "../components/LoadingSkeleton";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { isSafeImageUrl, validateBlogForm } from "../utils/validation";

export default function BlogEditorPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");

  const [loadingArticle, setLoadingArticle] = useState(isEditMode);
  const [loadError, setLoadError] = useState("");
  const [unauthorizedEdit, setUnauthorizedEdit] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [previewBroken, setPreviewBroken] = useState(false);

  useEffect(() => {
    if (!isEditMode) {
      setTitle("");
      setContent("");
      setImage("");
      setFieldErrors({});
      setSubmitError("");
      setPreviewBroken(false);
      setLoadingArticle(false);
      setLoadError("");
      setUnauthorizedEdit(false);
      return undefined;
    }

    const controller = new AbortController();
    setLoadingArticle(true);
    setLoadError("");
    setUnauthorizedEdit(false);

    getSingleBlog(id, controller.signal)
      .then((data) => {
        const blog = data?.blog;
        if (!blog) {
          setLoadError("Article not found.");
          return;
        }
        const authorId = extractEntityId(blog.author);
        if (user?.userId && authorId !== String(user.userId)) {
          setUnauthorizedEdit(true);
          return;
        }
        setTitle(blog.title || "");
        setContent(blog.content || "");
        setImage(blog.image || "");
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setLoadError(err?.message || "Failed to load article for editing.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingArticle(false);
        }
      });

    return () => controller.abort();
  }, [id, isEditMode, user?.userId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateBlogForm({ title, content, image });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setSubmitting(true);

    try {
      if (isEditMode) {
        const res = await updateBlog(id, { title, content, image });
        const savedId = res?.blog?._id || id;
        navigate(`/blogs/${savedId}`, {
          replace: true,
          state: { successMessage: "Article updated successfully." },
        });
      } else {
        const res = await createBlog({ title, content, image });
        const savedId = res?.blog?._id;
        if (savedId) {
          navigate(`/blogs/${savedId}`, {
            replace: true,
            state: { successMessage: "Article published successfully." },
          });
        } else {
          navigate("/my-blogs", {
            replace: true,
            state: { successMessage: "Article published successfully." },
          });
        }
      }
    } catch (err) {
      setSubmitError(
        err?.message ||
          (isEditMode ? "Could not update article." : "Could not publish article."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingArticle) {
    return <ArticleSkeleton />;
  }

  if (unauthorizedEdit) {
    return (
      <section className="mx-auto max-w-[640px] border border-hairline bg-surface p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-danger">
          403 · Not Authorized
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
          You can only edit your own articles
        </h1>
        <p className="mt-2 text-sm text-muted">
          Only the original author of this article can save edits to it.
        </p>
        <div className="mt-6">
          <Link
            to={`/blogs/${id}`}
            className="inline-flex min-h-[44px] items-center bg-ink px-5 py-2 text-sm font-medium text-white"
          >
            Return to Article
          </Link>
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-[720px]">
        <StatusBanner tone="error" message={loadError} />
        <div className="mt-4">
          <Link to="/my-blogs" className="text-sm font-medium text-accent underline">
            ← Back to My Blogs
          </Link>
        </div>
      </div>
    );
  }

  const showPreview = Boolean(image.trim() && isSafeImageUrl(image) && !previewBroken);

  return (
    <section aria-labelledby="editor-heading" className="mx-auto max-w-[720px]">
      <div className="border-b-2 border-ink pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          {isEditMode ? "Revision Desk" : "New Dispatch"}
        </p>
        <h1 id="editor-heading" className="mt-2 font-serif text-4xl font-semibold text-ink">
          {isEditMode ? "Edit Article" : "Write a New Article"}
        </h1>
      </div>

      {submitError && (
        <StatusBanner tone="error" message={submitError} className="mt-6" />
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5 border border-hairline bg-surface p-6 sm:p-8">
        <div>
          <label htmlFor="blog-title" className="block text-sm font-medium text-ink">
            Headline
          </label>
          <input
            id="blog-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (fieldErrors.title) setFieldErrors((prev) => ({ ...prev, title: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? "blog-title-error" : undefined}
            placeholder="Write a clear, memorable headline"
            className="mt-1.5 min-h-[44px] w-full border border-hairline bg-canvas px-3 py-2 font-serif text-xl text-ink focus:border-ink focus:outline-none"
          />
          {fieldErrors.title && (
            <p id="blog-title-error" className="mt-1 text-xs font-medium text-danger">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="blog-image" className="block text-sm font-medium text-ink">
            Cover Image URL <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="blog-image"
            type="url"
            value={image}
            onChange={(e) => {
              setImage(e.target.value);
              setPreviewBroken(false);
              if (fieldErrors.image) setFieldErrors((prev) => ({ ...prev, image: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.image)}
            aria-describedby={fieldErrors.image ? "blog-image-error" : "blog-image-hint"}
            placeholder="https://example.com/cover.jpg"
            className="mt-1.5 min-h-[44px] w-full border border-hairline bg-canvas px-3 py-2 font-mono text-sm text-ink focus:border-ink focus:outline-none"
          />
          <p id="blog-image-hint" className="mt-1 text-xs text-muted">
            Leave blank for a text-only editorial layout.
          </p>
          {fieldErrors.image && (
            <p id="blog-image-error" className="mt-1 text-xs font-medium text-danger">
              {fieldErrors.image}
            </p>
          )}
          {showPreview && (
            <div className="mt-3 border border-hairline bg-subtle p-2">
              <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
                Cover Preview
              </p>
              <img
                src={image.trim()}
                alt="Cover preview"
                onError={() => setPreviewBroken(true)}
                className="max-h-52 w-full object-cover"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="blog-content" className="block text-sm font-medium text-ink">
            Article Body
          </label>
          <textarea
            id="blog-content"
            rows={12}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (fieldErrors.content) setFieldErrors((prev) => ({ ...prev, content: "" }));
            }}
            aria-invalid={Boolean(fieldErrors.content)}
            aria-describedby={fieldErrors.content ? "blog-content-error" : undefined}
            placeholder="Write your article here…"
            className="mt-1.5 w-full border border-hairline bg-canvas px-3 py-3 text-[15px] leading-relaxed text-ink focus:border-ink focus:outline-none"
          />
          {fieldErrors.content && (
            <p id="blog-content-error" className="mt-1 text-xs font-medium text-danger">
              {fieldErrors.content}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-hairline pt-5">
          <Link
            to={isEditMode ? `/blogs/${id}` : "/my-blogs"}
            className="inline-flex min-h-[44px] items-center border border-hairline bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-ink"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] bg-accent px-6 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? isEditMode
                ? "Saving changes…"
                : "Publishing…"
              : isEditMode
                ? "Save Changes"
                : "Publish Article"}
          </button>
        </div>
      </form>
    </section>
  );
}
