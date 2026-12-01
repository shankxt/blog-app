const {
  createBlog,
  getAllBlogs,
  getSingleBlog,
  updateBlog,
  deleteBlog,
  getMyBlogs,
} = require("../controllers/blogController");
const { isAuthenticated } = require("../middleware/authMiddleware");

const router = require("express").Router();

router.post("/", isAuthenticated, createBlog);
router.get("/", getAllBlogs);
router.get("/my", isAuthenticated, getMyBlogs);
router.get("/:id", getSingleBlog);
router.put("/:id", isAuthenticated, updateBlog);
router.delete("/:id", isAuthenticated, deleteBlog);

module.exports = router;
