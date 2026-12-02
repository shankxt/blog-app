import { apiRequest } from "./client";

export function addComment(blogId, text) {
  return apiRequest(`/api/blogs/${blogId}/comments`, {
    method: "POST",
    body: {
      text: text.trim(),
    },
  });
}

export function deleteComment(blogId, commentId) {
  return apiRequest(`/api/blogs/${blogId}/comments/${commentId}`, {
    method: "DELETE",
  });
}
