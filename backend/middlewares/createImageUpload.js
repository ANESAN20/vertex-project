const multer = require("multer");
const path = require("path");

const {
  MAX_UPLOAD_SIZE,
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_MIME_TYPES,
  IMAGE_TYPE_ERROR_MESSAGE
} = require("../config/uploadConfig");

const createImageUpload = () => {
  const storage = multer.memoryStorage();

  const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const isAllowedByMime = ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype);
    const isAllowedByExtension =
      ALLOWED_IMAGE_EXTENSIONS.includes(extension);

    if (isAllowedByMime || isAllowedByExtension) {
      cb(null, true);
    } else {
      cb(new Error(IMAGE_TYPE_ERROR_MESSAGE), false);
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: MAX_UPLOAD_SIZE
    }
  });
};

module.exports = createImageUpload;