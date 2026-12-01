const isAdmin = (req, res, next) => {
  // Check whether the authenticated user has admin role
  const user = req.user;

  if (!user || user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required.",
    });
  }

  // Allow the request to continue if the user is an admin
  next();
};

module.exports = { isAdmin };
