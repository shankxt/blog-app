const {
  createBlog,
  getAllBlogs,
  getSingleBlog,
  updateBlog,
  deleteBlog,
  getMyBlogs,
  getAllBlogsAdmin,
  deleteAnyBlog,
} = require("../controllers/blogController");
const { isAdmin } = require("../middleware/adminMiddleware");
const { isAuthenticated } = require("../middleware/authMiddleware");

const router = require("express").Router();

router.post("/", isAuthenticated, createBlog);
router.get("/", getAllBlogs);
router.get("/my", isAuthenticated, getMyBlogs);
router.get("/:id", getSingleBlog);
router.put("/:id", isAuthenticated, updateBlog);
router.delete("/:id", isAuthenticated, deleteBlog);
router.get("/admin/blogs", isAuthenticated, isAdmin, getAllBlogsAdmin);
router.delete("/admin/blogs/:id", isAuthenticated, isAdmin, deleteAnyBlog);

module.exports = router;
