const multer = require("multer");

const {
  MAX_UPLOAD_MB,
  IMAGE_TYPE_ERROR_MESSAGE
} = require("../config/uploadConfig");

const errorHandler = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        message: `File too large. Maximum upload size is ${MAX_UPLOAD_MB} MB.`
      });
    }

    return res.status(400).json({
      message: "File upload error",
      error: error.message
    });
  }

  if (error.message === IMAGE_TYPE_ERROR_MESSAGE) {
    return res.status(400).json({
      message: IMAGE_TYPE_ERROR_MESSAGE
    });
  }

  return res.status(500).json({
    message: "Server error",
    error: error.message
  });
};

module.exports = {
  errorHandler
};