const { isAuthenticated } = require("../middleware/authMiddleware");
const {
  addComment,
  deleteComment,
} = require("../controllers/commentController");

const router = require("express").Router();
// Add a comment to a specific blog
router.post("/:id/comments", isAuthenticated, addComment);

// Delete a specific comment
router.delete("/:id/comments/:commentId", isAuthenticated, deleteComment);

module.exports = router;
