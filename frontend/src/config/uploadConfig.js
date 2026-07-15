export const MAX_UPLOAD_MB = 25;
export const MAX_UPLOAD_SIZE = MAX_UPLOAD_MB * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/tiff"
];

export const ALLOWED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".tif",
  ".tiff"
];

export const formatFileSize = (bytes) => {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }

  return `${value.toFixed(2)} ${units[unitIndex]}`;
};

export const validateImageFile = (file) => {
  if (!file) {
    return {
      valid: false,
      message: "Please select an image file."
    };
  }

  const extension = file.name
    .slice(file.name.lastIndexOf("."))
    .toLowerCase();

  const isAllowedType = ALLOWED_IMAGE_TYPES.includes(file.type);
  const isAllowedExtension = ALLOWED_IMAGE_EXTENSIONS.includes(extension);

  if (!isAllowedType && !isAllowedExtension) {
    return {
      valid: false,
      message: "Only JPG, PNG, WEBP, TIF and TIFF images are allowed."
    };
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    return {
      valid: false,
      message: `File is too large. Maximum upload size is ${MAX_UPLOAD_MB} MB. Selected file size: ${formatFileSize(file.size)}.`
    };
  }

  return {
    valid: true,
    message: ""
  };
};