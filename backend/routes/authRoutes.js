const express = require("express");

const {
  registerUser,
  loginUser,
  getMe,
  updateMyProfileImage
} = require("../controllers/authController");

const uploadUserImage = require("../middlewares/upload");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/register", uploadUserImage.single("profileImage"), registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);

router.patch(
  "/me/image",
  protect,
  uploadUserImage.single("profileImage"),
  updateMyProfileImage
);

module.exports = router;