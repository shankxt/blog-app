const mongoose = require("mongoose");
const Blog = require("../models/blogModel");

// Controller for creating a new blog
const createBlog = async (req, res) => {
  try {
    // Extract blog details from request body
    const { title, content, image } = req.body || {};

    // Validate required fields
    if (title === undefined || content === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide both title and content",
      });
    }

    if (typeof title !== "string" || typeof content !== "string") {
      return res.status(400).json({
        success: false,
        message: "Title and content must be strings",
      });
    }

    if (!title.trim() || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide both title and content",
      });
    }

    if (image !== undefined && (image === null || typeof image !== "string")) {
      return res.status(400).json({
        success: false,
        message: "Image must be a string",
      });
    }

    // Create a new blog document in MongoDB
    // author is taken from the logged-in user's JWT payload
    const blog = await Blog.create({
      title,
      content,
      image: image !== undefined ? image.trim() : "",
      author: req.user.userId,
    });

    // Return successfully created blog
    // 201 -> Resource created successfully
    return res.status(201).json({
      success: true,
      message: "Blog created successfully",
      blog: blog,
    });
  } catch (err) {
    console.error("Create Blog Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Controller for fetching all blogs created within the latest 24 hours
const getAllBlogs = async (req, res) => {
  try {
    // Get the current date and time
    const now = new Date();

    // Calculate the date and time exactly 24 hours ago
    const last24Hours = new Date(now - 24 * 60 * 60 * 1000);

    // Create MongoDB date filter
    const dateFilter = {
      createdAt: {
        // $gte -> Greater than or equal to
        // $lte -> Less than or equal to
        // Fetch blogs created between last24Hours and now
        $gte: last24Hours,
        $lte: now,
      },
    };

    // Pagination Implementation

    // Get page number through query parameters
    // Default page will be 1 if page is not provided
    const page = Number(req.query.page ?? 1);

    // Validate page number
    // Page must be a positive integer
    if (!Number.isInteger(page) || Number.isNaN(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Incorrect page value",
      });
    }

    // Concepts for pagination & formulas

    // Maximum number of blogs displayed on one page
    const limit = 10;

    // Calculate how many documents should be skipped
    // Formula: (currentPage - 1) * limit
    const skip = (page - 1) * limit;

    // Count total blogs matching our date filter
    const totalBlogs = await Blog.countDocuments(dateFilter);

    // Calculate total number of pages
    // Math.ceil() rounds the result upwards
    const totalPages = Math.ceil(totalBlogs / limit);

    // Filter and sort blogs with pagination limits
    const blogs = await Blog.find(dateFilter)
      // Sort by newest blogs first
      // _id is used as a secondary sorting condition
      .sort({ createdAt: -1, _id: -1 })

      // Skip previously fetched documents
      .skip(skip)

      // Limit the number of documents returned
      .limit(limit);

    // Check if no blogs are available for the requested page
    if (blogs.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No blogs available",

        // Pagination metadata
        pagination: {
          currentPage: page,
          totalBlogs,
          totalPages,

          // Check whether next and previous pages exist
          hasNextPage: totalPages > 0 && page < totalPages,
          hasPrevPage: totalPages > 0 && page > 1 && page <= totalPages,
        },

        // Return an empty array when no blogs are found
        blogs: [],
      });
    }

    // Successfully return fetched blogs
    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully",

      // Pagination details for frontend navigation
      pagination: {
        currentPage: page,
        totalBlogs,
        totalPages,
        hasNextPage: totalPages > 0 && page < totalPages,
        hasPrevPage: totalPages > 0 && page > 1 && page <= totalPages,
      },

      // Return fetched blog documents
      blogs: blogs,
    });
  } catch (err) {
    // Handle unexpected server errors
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Controller for fetching a single blog using its ID
const getSingleBlog = async (req, res) => {
  try {
    // Get blog ID from URL parameters
    const id = req.params.id;

    // Validate MongoDB ObjectId before querying database
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Id",
      });
    }

    // Find blog by ID
    // populate() replaces author ObjectId with selected user details
    const blog = await Blog.findById(id).populate("author", "username email");

    // Check whether the requested blog exists
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog doesn't exist",
      });
    }

    // Return successfully fetched blog
    return res.status(200).json({
      success: true,
      message: "Blog fetched successfully",
      blog: blog,
    });
  } catch (err) {
    // Handle unexpected server errors
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Controller for updating an existing blog
const updateBlog = async (req, res) => {
  try {
    // Get blog ID from URL parameters
    const id = req.params.id;

    // Extract updated blog details from request body
    const { title, content, image } = req.body || {};

    // Validate MongoDB ObjectId before querying database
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

    // Check whether the logged-in user is the author of this blog
    // Only the original author is allowed to update their blog
    if (!blog.author.equals(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this blog",
      });
    }

    // Allowed fields that are accepted to update the blog
    const allowedFields = { title, content, image };

    // Remove fields that were not provided in the request
    const entries = Object.entries(allowedFields).filter(
      ([key, value]) => value !== undefined,
    );

    // At least one allowed field must be provided
    if (entries.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required",
      });
    }

    // Validate each provided field
    for (const [key, value] of entries) {
      // Reject null values for all allowed fields
      if (value === null) {
        return res.status(400).json({
          success: false,
          message: `${key} cannot be null`,
        });
      }

      // Check whether the provided value is a string
      if (typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${key} must be a string`,
        });
      }

      // Title and content cannot be empty or whitespace-only
      if (key !== "image" && value.trim() === "") {
        return res.status(400).json({
          success: false,
          message: `${key} cannot be empty`,
        });
      }
    }

    for (const [key, value] of entries) {
      blog[key] = value;
    }

    await blog.save();

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog,
    });
  } catch (err) {
    // // Log the actual error in terminal
    // console.error("Update Blog Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteBlog = async (req, res) => {
  try {
    // Get blog ID from URL parameters
    const id = req.params.id;

    // Validate MongoDB ObjectId before querying database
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

    // Check whether the logged-in user is the author of this blog
    // Only the original author is allowed to delete their blog
    if (!blog.author.equals(req.user.userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this blog",
      });
    }

    // Delete the blog document
    await blog.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (err) {
    console.error("Delete Blog Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getMyBlogs = async (req, res) => {
  try {
    const id = req.user.userId;

    // Get page number through query parameters
    // Default page will be 1 if page is not provided
    const page = Number(req.query.page ?? 1);

    // Validate page number
    // Page must be a positive integer
    if (!Number.isInteger(page) || Number.isNaN(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Incorrect page value",
      });
    }

    const limit = 10;
    const skip = (page - 1) * limit;
    const authorFilter = { author: id };

    const totalBlogs = await Blog.countDocuments(authorFilter);
    const totalPages = Math.ceil(totalBlogs / limit);
    const blogs = await Blog.find(authorFilter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      message:
        blogs.length === 0 ? "No blogs available" : "Blogs fetched successfully",
      pagination: {
        currentPage: page,
        totalPages,
        totalBlogs,
        limit,
        hasNextPage: totalPages > 0 && page < totalPages,
        hasPrevPage: totalPages > 0 && page > 1 && page <= totalPages,
      },
      blogs,
    });
  } catch (err) {
    console.error("Get My Blogs Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Controller for fetching all blogs across all users (Admin only)
const getAllBlogsAdmin = async (req, res) => {
  try {
    // Get page number through query parameters
    // Default page will be 1 if page is not provided
    const page = Number(req.query.page ?? 1);

    // Validate page number
    // Page must be a positive integer
    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Incorrect page value",
      });
    }

    // Maximum number of blogs displayed on one page
    const limit = 10;

    // Calculate how many documents should be skipped
    const skip = (page - 1) * limit;

    // Count all blogs across all users
    const totalBlogs = await Blog.countDocuments();

    // Calculate total number of pages
    const totalPages = Math.ceil(totalBlogs / limit);

    // Fetch all blogs with sorting and pagination
    const blogs = await Blog.find()
      .populate("author", "username email")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit);

    // Return an empty array if no blogs are available
    if (blogs.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No blogs available",
        pagination: {
          currentPage: page,
          totalBlogs,
          totalPages,
          hasNextPage: totalPages > 0 && page < totalPages,
          hasPrevPage: totalPages > 0 && page > 1 && page <= totalPages,
        },
        blogs: [],
      });
    }

    // Successfully return all blogs
    return res.status(200).json({
      success: true,
      message: "All blogs fetched successfully",
      pagination: {
        currentPage: page,
        totalBlogs,
        totalPages,
        hasNextPage: totalPages > 0 && page < totalPages,
        hasPrevPage: totalPages > 0 && page > 1 && page <= totalPages,
      },
      blogs,
    });
  } catch (err) {
    console.error("Get All Blogs Admin Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Controller for deleting any blog (Admin only)
const deleteAnyBlog = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate blog ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    // Find the blog by ID
    const blog = await Blog.findById(id);

    // Check whether the blog exists
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Delete the blog without checking ownership
    await blog.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully by admin",
    });
  } catch (err) {
    console.error("Admin Delete Blog Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Export all blog controllers to use them inside routes
module.exports = {
  createBlog,
  getAllBlogs,
  getSingleBlog,
  updateBlog,
  deleteBlog,
  getMyBlogs,
  getAllBlogsAdmin,
  deleteAnyBlog
};
