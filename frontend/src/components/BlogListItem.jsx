import { useState } from "react";
import { Link } from "react-router-dom";
import { formatAuthorLabel } from "../api/normalizers";
import { isSafeImageUrl } from "../utils/validation";
import {
  estimateReadingMinutes,
  formatDate,
  formatExcerpt,
  formatRelativeHours,
} from "../utils/formatters";

export default function BlogListItem({
  blog,
  currentUserId = "",
  showOwnerActions = false,
  onDeleteRequest,
}) {
  const [imgBroken, setImgBroken] = useState(false);
  const hasImage = Boolean(blog.image && isSafeImageUrl(blog.image) && !imgBroken);
  const commentCount = Array.isArray(blog.comments) ? blog.comments.length : 0;
  const authorLabel = formatAuthorLabel(blog.author, currentUserId);
  const readMinutes = estimateReadingMinutes(blog.content);

  return (
    <article className="border-b border-hairline py-6 first:pt-2">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
            <time dateTime={blog.createdAt} title={formatDate(blog.createdAt, true)}>
              {formatRelativeHours(blog.createdAt)}
            </time>
            <span aria-hidden="true">·</span>
            <span>By {authorLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{readMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>
              {commentCount} {commentCount === 1 ? "comment" : "comments"}
            </span>
          </div>

          <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-tight text-ink">
            <Link
              to={`/blogs/${blog._id}`}
              className="hover:text-accent hover:underline hover:decoration-1 hover:underline-offset-4"
            >
              {blog.title}
            </Link>
          </h2>

          <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-muted">
            {formatExcerpt(blog.content)}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Link
              to={`/blogs/${blog._id}`}
              className="inline-flex min-h-[36px] items-center text-xs font-semibold uppercase tracking-wider text-accent hover:text-accent-hover"
            >
              Read article →
            </Link>

            {showOwnerActions && (
              <>
                <Link
                  to={`/blogs/${blog._id}/edit`}
                  className="inline-flex min-h-[36px] items-center border border-hairline bg-surface px-3 py-1 text-xs font-medium text-ink hover:border-ink"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => onDeleteRequest?.(blog)}
                  className="inline-flex min-h-[36px] items-center border border-danger/40 bg-surface px-3 py-1 text-xs font-medium text-danger hover:bg-danger hover:text-white"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        {hasImage && (
          <Link
            to={`/blogs/${blog._id}`}
            tabIndex={-1}
            aria-hidden="true"
            className="block shrink-0 overflow-hidden border border-hairline bg-subtle sm:w-44"
          >
            <img
              src={blog.image}
              alt=""
              loading="lazy"
              onError={() => setImgBroken(true)}
              className="aspect-[16/10] w-full object-cover"
            />
          </Link>
        )}
      </div>
    </article>
  );
}
