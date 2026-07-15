const express = require("express");
const {
  getPeopleStatus,
  getPeople,
  updatePersonImage
} = require("../controllers/peopleController");

const { protect } = require("../middlewares/authMiddleware");
const uploadPeopleImage = require("../middlewares/uploadPeopleImage");

const router = express.Router();

router.get("/", protect, getPeople);
router.get("/status", protect, getPeopleStatus);

router.patch(
  "/:id/image",
  protect,
  uploadPeopleImage.single("image"),
  updatePersonImage
);

module.exports = router;