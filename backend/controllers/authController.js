const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
});

// Controller for registering a new user
const registerUser = async (req, res) => {
  try {
    // Extract user details from request body
    const { username, email, password } = req.body || {};

    // Validate all required fields exist
    if (username === undefined || email === undefined || password === undefined) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Username, email, and password must be strings",
      });
    }

    const trimmedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedUsername || !normalizedEmail || password.length === 0) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    // Preserve original password; reject whitespace-only or < 6 chars before hashing
    if (password.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Password cannot be empty or whitespace only",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    // Check whether a user already exists with the provided email
    const existingUser = await User.findOne({ email: normalizedEmail });

    // Prevent duplicate user registration
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // Hash the user's password before storing it in the database
    // 10 represents the salt rounds used by bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new user document in MongoDB (role always defaults to "user")
    await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password: hashedPassword,
    });

    // Return successful registration response
    // 201 -> Resource created successfully
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    console.error("Register User Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Controller for authenticating an existing user
const loginUser = async (req, res) => {
  try {
    // Extract login credentials from request body
    const { email, password } = req.body || {};

    // Validate required login fields
    if (email === undefined || password === undefined) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email and password must be strings",
      });
    }

    // Normalize email before searching in database; preserve raw password
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || password.length === 0) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Find user using normalized email
    const existingUser = await User.findOne({ email: normalizedEmail });

    // Check whether the user exists
    // 401 -> Unauthorized request
    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare entered password with the hashed password stored in database
    // bcrypt.compare() returns true if both passwords match
    const isPasswordCorrect = await bcrypt.compare(
      password,
      existingUser.password,
    );

    // Reject login if password does not match
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT token after successful authentication
    const token = jwt.sign(
      {
        userId: existingUser._id,
        role: existingUser.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Store JWT token inside an HTTP cookie
    res.cookie("token", token, {
      ...getCookieOptions(),
      // Cookie expiration time: 7 days in milliseconds
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Return successful login response
    return res.status(200).json({
      success: true,
      message: "Login successful",
    });
  } catch (err) {
    console.error("Login User Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Controller for logging out the currently authenticated user
const logoutUser = async (req, res) => {
  try {
    // Clear the authentication cookie from the client's browser
    // Cookie options should match the options used while setting the cookie
    res.clearCookie("token", getCookieOptions());

    // Return successful logout response
    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (err) {
    console.error("Logout User Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Export authentication controllers to use them inside routes
module.exports = { registerUser, loginUser, logoutUser };
