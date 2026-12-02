const mongoose = require("mongoose");
const Blog = require("../models/blogModel");

// Add a new comment to a specific blog
const addComment = async (req, res) => {
  try {
    // Get the blog ID from URL parameters
    const id = req.params.id;

    // Validate MongoDB ObjectId before querying the database
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Id",
      });
    }

    // Find the blog document using its ID
    const blog = await Blog.findById(id);

    // Check whether the requested blog exists
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog doesn't exist",
      });
    }

    // Get the comment text from request body
    const { text } = req.body || {};

    // Validate comment text to ensure it is a string
    if (typeof text !== "string") {
      return res.status(400).json({
        success: false,
        message: "Comment must be a string",
      });
    }

    // Reject empty or whitespace-only comments
    if (text.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    // Add the new comment with the logged-in user's ID
    blog.comments.push({
      user: req.user.userId,
      text: text.trim(),
    });

    // Save the updated blog document in the database
    await blog.save();

    // Send success response with the newly added comment
    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment: blog.comments[blog.comments.length - 1],
    });
  } catch (err) {
    // Log unexpected errors for debugging
    console.error("Add Comment Error:", err);

    // Return a generic server error response
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete an existing comment from a specific blog
const deleteComment = async (req, res) => {
  try {
    // Get the blog ID and comment ID from URL parameters
    const { id, commentId } = req.params;

    // Validate both MongoDB ObjectIds before querying the database
    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID",
      });
    }

    // Find the blog document using its ID
    const blog = await Blog.findById(id);

    // Check whether the requested blog exists
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Find the requested comment inside the blog's comments array
    const comment = blog.comments.id(commentId);

    // Check whether the requested comment exists
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    // Verify that the logged-in user is the owner of the comment
    if (!comment.user.equals(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this comment",
      });
    }

    // Remove the comment from the blog's comments array
    await comment.deleteOne();

    // Save the updated blog document to persist the deletion
    await blog.save();

    // Send success response after successfully deleting the comment
    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (err) {
    // Log unexpected errors for debugging
    console.error("Delete Comment Error:", err);

    // Return a generic server error response
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Export comment controller functions for use in routes
module.exports = { addComment, deleteComment };
