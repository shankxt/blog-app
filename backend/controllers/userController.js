const mongoose = require("mongoose");
const User = require("../models/userModel");
const Blog = require("../models/blogModel");

const getMyProfile = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    user: req.user,
  });
};

// Controller for fetching all registered users (Admin only)
const getAllUsers = async (req, res) => {
  try {
    // Get page number through query parameters
    // Default page will be 1 if page is not provided
    const page = Number(req.query.page ?? 1);

    // Validate page number
    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Incorrect page value",
      });
    }

    // Maximum number of users displayed on one page
    const limit = 10;

    // Calculate how many documents should be skipped
    const skip = (page - 1) * limit;

    // Count all registered users
    const totalUsers = await User.countDocuments();

    // Calculate total number of pages
    const totalPages = Math.ceil(totalUsers / limit);

    // Fetch users with pagination
    // Exclude password from the response
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit);

    // Check if no users are available
    if (users.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No users available",
        pagination: {
          currentPage: page,
          totalUsers,
          totalPages,
          hasNextPage: totalPages > 0 && page < totalPages,
          hasPrevPage: totalPages > 0 && page > 1 && page <= totalPages,
        },
        users: [],
      });
    }

    // Successfully return all users
    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      pagination: {
        currentPage: page,
        totalUsers,
        totalPages,
        hasNextPage: totalPages > 0 && page < totalPages,
        hasPrevPage: totalPages > 0 && page > 1 && page <= totalPages,
      },
      users,
    });
  } catch (err) {
    console.error("Get All Users Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
// Controller for deleting a user and their associated content (Admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate user ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    // Prevent the admin from deleting their own account
    if (id === req.user.userId) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete your own admin account",
      });
    }

    // Find the user by ID
    const user = await User.findById(id);

    // Check whether the user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent deletion of another admin account
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be deleted through this endpoint",
      });
    }

    // Delete all blogs created by this user
    await Blog.deleteMany({ author: id });

    // Remove this user's comments from other users' blogs
    await Blog.updateMany(
      { "comments.user": id },
      {
        $pull: {
          comments: { user: id },
        },
      },
    );

    // Delete the user account
    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: "User and associated content deleted successfully",
    });
  } catch (err) {
    console.error("Delete User Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { getMyProfile, getAllUsers, deleteUser };
