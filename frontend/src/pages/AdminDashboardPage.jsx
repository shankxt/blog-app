import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { deleteAnyBlog, getAllBlogsAdmin } from "../api/blogApi";
import { formatAuthorLabel } from "../api/normalizers";
import { deleteUser, getAllUsers } from "../api/userApi";
import ConfirmDialog from "../components/ConfirmDialog";
import { TableSkeleton } from "../components/LoadingSkeleton";
import Pagination from "../components/Pagination";
import StatusBanner from "../components/StatusBanner";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/formatters";

export default function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "users" ? "users" : "blogs";
  const pageParam = Number(searchParams.get("page") ?? 1);
  const currentPage = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;

  const { user } = useAuth();

  const [blogs, setBlogs] = useState([]);
  const [blogsPagination, setBlogsPagination] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersPagination, setUsersPagination] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'blog'|'user', item }
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    if (activeTab === "blogs") {
      getAllBlogsAdmin(currentPage, controller.signal)
        .then((data) => {
          setBlogs(data.blogs);
          setBlogsPagination(data.pagination);
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          setError(err?.message || "Failed to load blogs.");
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    } else {
      getAllUsers(currentPage, controller.signal)
        .then((data) => {
          setUsers(data.users);
          setUsersPagination(data.pagination);
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          setError(err?.message || "Failed to load users.");
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }

    return () => controller.abort();
  }, [activeTab, currentPage, reloadKey]);

  const switchTab = (tab) => {
    setStatusMessage("");
    setDeleteError("");
    setSearchParams({ tab, page: "1" });
  };

  const handlePageChange = (nextPage) => {
    setSearchParams({ tab: activeTab, page: String(nextPage) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");

    try {
      if (deleteTarget.type === "blog") {
        await deleteAnyBlog(deleteTarget.item._id);
        const shouldStepBack = blogs.length === 1 && currentPage > 1;
        setStatusMessage(`Deleted blog "${deleteTarget.item.title}".`);
        setDeleteTarget(null);
        if (shouldStepBack) {
          setSearchParams({ tab: "blogs", page: String(currentPage - 1) });
        } else {
          setReloadKey((k) => k + 1);
        }
      } else {
        await deleteUser(deleteTarget.item._id);
        const shouldStepBack = users.length === 1 && currentPage > 1;
        setStatusMessage(
          `Deleted user "${deleteTarget.item.username || deleteTarget.item.email}" and their associated blogs and comments.`,
        );
        setDeleteTarget(null);
        if (shouldStepBack) {
          setSearchParams({ tab: "users", page: String(currentPage - 1) });
        } else {
          setReloadKey((k) => k + 1);
        }
      }
    } catch (err) {
      setDeleteError(err?.message || "Delete operation failed.");
    } finally {
      setDeleting(false);
    }
  };

  const activePagination = activeTab === "blogs" ? blogsPagination : usersPagination;

  return (
    <section aria-labelledby="admin-heading">
      <div className="border-b-2 border-ink pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
          Moderation & Directory
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 id="admin-heading" className="font-serif text-4xl font-semibold text-ink">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-muted">
              Manage all published blogs across dates and review registered accounts.
            </p>
          </div>

          <div role="tablist" aria-label="Admin sections" className="flex border border-hairline bg-surface">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "blogs"}
              onClick={() => switchTab("blogs")}
              className={`min-h-[44px] px-5 py-2 text-sm font-medium ${
                activeTab === "blogs"
                  ? "bg-ink text-white"
                  : "text-muted hover:text-ink"
              }`}
            >
              All Blogs
              {blogsPagination ? ` (${blogsPagination.totalItems})` : ""}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "users"}
              onClick={() => switchTab("users")}
              className={`min-h-[44px] border-l border-hairline px-5 py-2 text-sm font-medium ${
                activeTab === "users"
                  ? "bg-ink text-white"
                  : "text-muted hover:text-ink"
              }`}
            >
              Users
              {usersPagination ? ` (${usersPagination.totalItems})` : ""}
            </button>
          </div>
        </div>
      </div>

      {statusMessage && (
        <StatusBanner
          tone="success"
          message={statusMessage}
          onDismiss={() => setStatusMessage("")}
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

      <div className="mt-6">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : activeTab === "blogs" ? (
          blogs.length === 0 && !error ? (
            <div className="border border-hairline bg-surface p-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-ink">
                {blogsPagination?.isOutOfRange
                  ? `No blogs on page ${currentPage}`
                  : "No blogs found in the database"}
              </h2>
              {blogsPagination?.isOutOfRange && (
                <button
                  type="button"
                  onClick={() => handlePageChange(1)}
                  className="mt-4 min-h-[44px] bg-accent px-5 py-2 text-sm font-medium text-white"
                >
                  Return to Page 1
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto border border-hairline bg-surface md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-hairline bg-subtle font-mono text-xs uppercase tracking-wider text-muted">
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Author</th>
                      <th className="px-4 py-3 font-medium">Comments</th>
                      <th className="px-4 py-3 font-medium">Published</th>
                      <th className="px-4 py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {blogs.map((blog) => (
                      <tr key={blog._id} className="hover:bg-canvas/60">
                        <td className="px-4 py-3.5 font-medium text-ink">
                          <Link
                            to={`/blogs/${blog._id}`}
                            className="hover:text-accent hover:underline"
                          >
                            {blog.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3.5 text-muted">
                          <div>{formatAuthorLabel(blog.author, user?.userId)}</div>
                          {blog.author?.email && (
                            <div className="font-mono text-xs">{blog.author.email}</div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-muted">
                          {Array.isArray(blog.comments) ? blog.comments.length : 0}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-muted">
                          {formatDate(blog.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError("");
                              setDeleteTarget({ type: "blog", item: blog });
                            }}
                            className="min-h-[36px] border border-danger/40 px-3 py-1 text-xs font-medium text-danger hover:bg-danger hover:text-white"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile stacked list */}
              <div className="divide-y divide-hairline border border-hairline bg-surface md:hidden">
                {blogs.map((blog) => (
                  <div key={blog._id} className="p-4">
                    <Link
                      to={`/blogs/${blog._id}`}
                      className="font-serif text-lg font-semibold text-ink hover:text-accent"
                    >
                      {blog.title}
                    </Link>
                    <p className="mt-1 font-mono text-xs text-muted">
                      {formatAuthorLabel(blog.author, user?.userId)} · {formatDate(blog.createdAt)} ·{" "}
                      {Array.isArray(blog.comments) ? blog.comments.length : 0} comments
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Link
                        to={`/blogs/${blog._id}`}
                        className="inline-flex min-h-[40px] items-center border border-hairline px-3 py-1.5 text-xs font-medium text-ink"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError("");
                          setDeleteTarget({ type: "blog", item: blog });
                        }}
                        className="min-h-[40px] border border-danger/40 px-3 py-1.5 text-xs font-medium text-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )
        ) : users.length === 0 && !error ? (
          <div className="border border-hairline bg-surface p-8 text-center">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {usersPagination?.isOutOfRange
                ? `No users on page ${currentPage}`
                : "No users found"}
            </h2>
            {usersPagination?.isOutOfRange && (
              <button
                type="button"
                onClick={() => handlePageChange(1)}
                className="mt-4 min-h-[44px] bg-accent px-5 py-2 text-sm font-medium text-white"
              >
                Return to Page 1
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop users table */}
            <div className="hidden overflow-x-auto border border-hairline bg-surface md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-hairline bg-subtle font-mono text-xs uppercase tracking-wider text-muted">
                    <th className="px-4 py-3 font-medium">Username</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {users.map((entry) => {
                    const isSelf = String(entry._id) === String(user?.userId);
                    const isTargetAdmin = entry.role === "admin";
                    const cannotDelete = isSelf || isTargetAdmin;

                    return (
                      <tr key={entry._id} className="hover:bg-canvas/60">
                        <td className="px-4 py-3.5 font-medium text-ink">
                          {entry.username}
                          {isSelf && (
                            <span className="ml-2 font-mono text-xs text-muted">(you)</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-muted">
                          {entry.email}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block border px-2 py-0.5 font-mono text-xs uppercase ${
                              isTargetAdmin
                                ? "border-accent/40 bg-accent/10 text-accent"
                                : "border-hairline bg-subtle text-ink"
                            }`}
                          >
                            {entry.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-muted">
                          {formatDate(entry.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {cannotDelete ? (
                            <span className="font-mono text-xs text-muted">
                              Protected
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError("");
                                setDeleteTarget({ type: "user", item: entry });
                              }}
                              className="min-h-[36px] border border-danger/40 px-3 py-1 text-xs font-medium text-danger hover:bg-danger hover:text-white"
                            >
                              Delete User
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked user list */}
            <div className="divide-y divide-hairline border border-hairline bg-surface md:hidden">
              {users.map((entry) => {
                const isSelf = String(entry._id) === String(user?.userId);
                const isTargetAdmin = entry.role === "admin";
                const cannotDelete = isSelf || isTargetAdmin;

                return (
                  <div key={entry._id} className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-ink">
                        {entry.username}
                        {isSelf ? " (you)" : ""}
                      </span>
                      <span className="border border-hairline bg-subtle px-2 py-0.5 font-mono text-xs uppercase text-ink">
                        {entry.role}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-muted">{entry.email}</p>
                    <p className="mt-1 font-mono text-xs text-muted">
                      Joined {formatDate(entry.createdAt)}
                    </p>
                    <div className="mt-3">
                      {cannotDelete ? (
                        <span className="font-mono text-xs text-muted">
                          Admin accounts cannot be deleted here
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError("");
                            setDeleteTarget({ type: "user", item: entry });
                          }}
                          className="min-h-[40px] border border-danger/40 px-3 py-1.5 text-xs font-medium text-danger"
                        >
                          Delete User
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {!loading && !error && (
        <Pagination
          pagination={activePagination}
          onPageChange={handlePageChange}
          itemLabel={activeTab === "blogs" ? "total blogs" : "users"}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === "user"
            ? "Delete user and all their content?"
            : "Delete this blog post?"
        }
        description={
          deleteTarget?.type === "user"
            ? `This will permanently delete "${deleteTarget.item.username}" (${deleteTarget.item.email}), remove all blogs they authored, and strip their comments from other articles.`
            : `This will permanently delete "${deleteTarget?.item?.title || ""}" as administrator.`
        }
        confirmLabel={deleteTarget?.type === "user" ? "Delete User & Content" : "Delete Blog"}
        busyLabel="Deleting…"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
