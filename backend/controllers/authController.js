const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const {
  createWebpFilename,
  optimizeImageToWebp,
  getPublicUploadPath,
  deleteUploadByPublicPath
} = require("../utils/imageOptimizer");

const USERS_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "users");

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
};

const optimizeUserProfileImage = async (fileBuffer) => {
  const outputFilename = createWebpFilename("user");

  const result = await optimizeImageToWebp({
    input: fileBuffer,
    outputDirectory: USERS_UPLOAD_DIR,
    outputFilename,
    width: 256,
    quality: 80,
    keepAspectRatio: false
  });

  return {
    profileImage: getPublicUploadPath("users", outputFilename),
    optimization: result
  };
};

const registerUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password are required"
      });
    }

    if (username.length < 3) {
      return res.status(400).json({
        message: "Username must be at least 3 characters"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const normalizedUsername = username.trim().toLowerCase();

    const existingUser = await User.findOne({
      username: normalizedUsername
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Username already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let profileImage = "";
    let imageOptimization = null;

    if (req.file) {
      const optimized = await optimizeUserProfileImage(req.file.buffer);
      profileImage = optimized.profileImage;
      imageOptimization = optimized.optimization;
    }

    const user = await User.create({
      username: normalizedUsername,
      password: hashedPassword,
      profileImage
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        profileImage: user.profileImage,
        createdAt: user.createdAt
      },
      imageOptimization: imageOptimization
        ? {
            originalSize: imageOptimization.originalSize,
            optimizedSize: imageOptimization.optimizedSize,
            savedBytes: imageOptimization.savedBytes,
            savingPercent: imageOptimization.savingPercent
          }
        : null
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Username already exists"
      });
    }

    return res.status(500).json({
      message: "Register failed",
      error: error.message
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password are required"
      });
    }

    const normalizedUsername = username.trim().toLowerCase();

    const user = await User.findOne({
      username: normalizedUsername
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid username or password"
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid username or password"
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        profileImage: user.profileImage,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed",
      error: error.message
    });
  }
};

const getMe = async (req, res) => {
  return res.status(200).json({
    user: req.user
  });
};

const updateMyProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Profile image file is required"
      });
    }

    const oldProfileImage = req.user.profileImage;

    const optimized = await optimizeUserProfileImage(req.file.buffer);

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        profileImage: optimized.profileImage
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    deleteUploadByPublicPath(oldProfileImage, "users", ["user-"]);

    return res.status(200).json({
      message: "Profile image updated successfully",
      user: updatedUser,
      imageOptimization: {
        originalSize: optimized.optimization.originalSize,
        optimizedSize: optimized.optimization.optimizedSize,
        savedBytes: optimized.optimization.savedBytes,
        savingPercent: optimized.optimization.savingPercent
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Profile image update failed",
      error: error.message
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateMyProfileImage
};