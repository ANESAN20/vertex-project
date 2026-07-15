const MAX_UPLOAD_MB = 25;

const MAX_UPLOAD_SIZE = MAX_UPLOAD_MB * 1024 * 1024;

const ALLOWED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".tif",
  ".tiff"
];

const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/tiff",
  "image/tif"
];

const IMAGE_TYPE_ERROR_MESSAGE =
  "Only JPG, PNG, WEBP, TIF and TIFF image files are allowed";

module.exports = {
  MAX_UPLOAD_MB,
  MAX_UPLOAD_SIZE,
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_MIME_TYPES,
  IMAGE_TYPE_ERROR_MESSAGE
};