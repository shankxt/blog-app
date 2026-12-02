import { apiRequest } from "./client";
import { normalizePagination } from "./normalizers";

export async function getRecentBlogs(page = 1, signal) {
  const data = await apiRequest(`/api/blogs?page=${page}`, {
    method: "GET",
    signal,
  });
  return {
    ...data,
    blogs: Array.isArray(data.blogs) ? data.blogs : [],
    pagination: normalizePagination(data.pagination),
  };
}

export async function getMyBlogs(page = 1, signal) {
  const data = await apiRequest(`/api/blogs/my?page=${page}`, {
    method: "GET",
    signal,
  });
  return {
    ...data,
    blogs: Array.isArray(data.blogs) ? data.blogs : [],
    pagination: normalizePagination(data.pagination),
  };
}

export function getSingleBlog(id, signal) {
  return apiRequest(`/api/blogs/${id}`, {
    method: "GET",
    signal,
  });
}

export function createBlog({ title, content, image = "" }) {
  return apiRequest("/api/blogs", {
    method: "POST",
    body: {
      title: title.trim(),
      content: content.trim(),
      image: typeof image === "string" ? image.trim() : "",
    },
  });
}

export function updateBlog(id, { title, content, image }) {
  const payload = {};
  if (title !== undefined) payload.title = title.trim();
  if (content !== undefined) payload.content = content.trim();
  if (image !== undefined) payload.image = typeof image === "string" ? image.trim() : "";

  return apiRequest(`/api/blogs/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteBlog(id) {
  return apiRequest(`/api/blogs/${id}`, {
    method: "DELETE",
  });
}

export async function getAllBlogsAdmin(page = 1, signal) {
  const data = await apiRequest(`/api/blogs/admin/blogs?page=${page}`, {
    method: "GET",
    signal,
  });
  return {
    ...data,
    blogs: Array.isArray(data.blogs) ? data.blogs : [],
    pagination: normalizePagination(data.pagination),
  };
}

export function deleteAnyBlog(id) {
  return apiRequest(`/api/blogs/admin/blogs/${id}`, {
    method: "DELETE",
  });
}
