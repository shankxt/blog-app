const {
  getMyProfile,
  getAllUsers,
  deleteUser,
} = require("../controllers/userController");

const { isAuthenticated } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

const router = require("express").Router();

// Admin routes
router.get("/admin/users", isAuthenticated, isAdmin, getAllUsers);
router.delete("/admin/users/:id", isAuthenticated, isAdmin, deleteUser);

// Existing profile route
router.get("/me", isAuthenticated, getMyProfile);

module.exports = router;
