const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isSafeImageUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateRegisterForm({ username, email, password }) {
  const errors = {};

  if (typeof username !== "string" || username.trim().length === 0) {
    errors.username = "Username is required.";
  }

  if (typeof email !== "string" || email.trim().length === 0) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address (for example, name@example.com).";
  }

  // Never trim the actual password; reject whitespace-only or < 6 chars on client
  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Password is required.";
  } else if (password.trim().length === 0) {
    errors.password = "Password cannot consist only of spaces.";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters long.";
  }

  return errors;
}

export function validateLoginForm({ email, password }) {
  const errors = {};

  if (typeof email !== "string" || email.trim().length === 0) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  // Preserve original password; reject empty or whitespace-only
  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Password is required.";
  } else if (password.trim().length === 0) {
    errors.password = "Password cannot consist only of spaces.";
  }

  return errors;
}

export function validateBlogForm({ title, content, image }) {
  const errors = {};

  if (typeof title !== "string" || title.trim().length === 0) {
    errors.title = "Title is required.";
  }

  if (typeof content !== "string" || content.trim().length === 0) {
    errors.content = "Article content is required.";
  }

  if (typeof image === "string" && image.trim().length > 0 && !isSafeImageUrl(image)) {
    errors.image = "Image URL must start with http://, https://, or /.";
  }

  return errors;
}

export function validateCommentInput(text) {
  if (typeof text !== "string" || text.trim().length === 0) {
    return "Comment cannot be empty.";
  }
  return "";
}
