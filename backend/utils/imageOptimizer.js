const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const ensureDirectoryExists = (directoryPath) => {
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
};

const formatBytes = (bytes) => {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }

  return `${value.toFixed(2)} ${units[unitIndex]}`;
};

const createWebpFilename = (prefix) => {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
};

const getInputSize = (input) => {
  if (Buffer.isBuffer(input)) {
    return input.length;
  }

  return fs.statSync(input).size;
};

const optimizeImageToWebp = async ({
  input,
  outputDirectory,
  outputFilename,
  width = 512,
  quality = 80,
  keepAspectRatio = true
}) => {
  ensureDirectoryExists(outputDirectory);

  const outputPath = path.join(outputDirectory, outputFilename);

  const transformer = sharp(input, {
    failOn: "none",
    limitInputPixels: false
  }).rotate();

  if (keepAspectRatio) {
    transformer.resize({
      width,
      withoutEnlargement: true
    });
  } else {
    transformer.resize(width, width, {
      fit: "cover",
      position: "center",
      withoutEnlargement: true
    });
  }

  await transformer
    .webp({
      quality,
      effort: 2
    })
    .toFile(outputPath);

  const originalSize = getInputSize(input);
  const optimizedSize = fs.statSync(outputPath).size;

  return {
    outputPath,
    originalSize,
    optimizedSize,
    savedBytes: originalSize - optimizedSize,
    savingPercent:
      originalSize > 0
        ? Number(((1 - optimizedSize / originalSize) * 100).toFixed(2))
        : 0
  };
};

const getPublicUploadPath = (folderName, filename) => {
  return `/uploads/${folderName}/${filename}`;
};

const deleteUploadByPublicPath = (publicPath, folderName, allowedPrefixes = []) => {
  if (!publicPath) return;

  const expectedPrefix = `/uploads/${folderName}/`;

  if (!publicPath.startsWith(expectedPrefix)) return;

  const filename = path.basename(publicPath);

  if (
    allowedPrefixes.length > 0 &&
    !allowedPrefixes.some((prefix) => filename.startsWith(prefix))
  ) {
    return;
  }

  const absolutePath = path.join(__dirname, "..", "uploads", folderName, filename);

  if (fs.existsSync(absolutePath)) {
    fs.unlinkSync(absolutePath);
  }
};

module.exports = {
  ensureDirectoryExists,
  formatBytes,
  createWebpFilename,
  optimizeImageToWebp,
  getPublicUploadPath,
  deleteUploadByPublicPath
};