const fs = require("fs");
const path = require("path");
const {
  ensureDirectoryExists,
  formatBytes,
  optimizeImageToWebp
} = require("../utils/imageOptimizer");

const RAW_IMAGES_DIR = path.join(__dirname, "..", "datasets", "raw-images");
const PEOPLE_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "people");

const SUPPORTED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".tif",
  ".tiff"
];

const IMAGE_POOL_PREFIX = "image-";
const IMAGE_POOL_EXTENSION = ".webp";

const TARGET_WIDTH = 512;
const WEBP_QUALITY = 80;
const CONCURRENCY_LIMIT = 5;

const padNumber = (number) => {
  return String(number).padStart(6, "0");
};

const isSupportedImageFile = (filename) => {
  const extension = path.extname(filename).toLowerCase();
  return SUPPORTED_EXTENSIONS.includes(extension);
};

const clearOldGeneratedPoolImages = () => {
  ensureDirectoryExists(PEOPLE_UPLOAD_DIR);

  const files = fs.readdirSync(PEOPLE_UPLOAD_DIR);

  let deletedCount = 0;

  for (const file of files) {
    const isOldGeneratedImage =
      file.startsWith(IMAGE_POOL_PREFIX) &&
      file.endsWith(IMAGE_POOL_EXTENSION);

    const isOldSvgAvatar =
      file.startsWith("avatar-") &&
      file.endsWith(".svg");

    if (isOldGeneratedImage || isOldSvgAvatar) {
      fs.unlinkSync(path.join(PEOPLE_UPLOAD_DIR, file));
      deletedCount++;
    }
  }

  console.log(`Deleted ${deletedCount} old generated pool images.`);
};

const runWithConcurrency = async (items, limit, task) => {
  const results = [];
  let currentIndex = 0;

  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (currentIndex < items.length) {
        const index = currentIndex;
        currentIndex++;

        try {
          const result = await task(items[index], index);
          results[index] = {
            success: true,
            result
          };
        } catch (error) {
          results[index] = {
            success: false,
            error
          };
        }
      }
    }
  );

  await Promise.all(workers);

  return results;
};

const prepareImagePool = async () => {
  try {
    const countArg = Number(process.argv[2]);
    const targetCount = countArg || 1000;

    if (!fs.existsSync(RAW_IMAGES_DIR)) {
      throw new Error(`Raw images folder not found: ${RAW_IMAGES_DIR}`);
    }

    ensureDirectoryExists(PEOPLE_UPLOAD_DIR);

    const rawImages = fs
      .readdirSync(RAW_IMAGES_DIR)
      .filter(isSupportedImageFile)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    if (rawImages.length < targetCount) {
      throw new Error(
        `Not enough raw images. Found ${rawImages.length}, but ${targetCount} required.`
      );
    }

    const selectedImages = rawImages.slice(0, targetCount);

    console.log(`Found ${rawImages.length} supported raw images.`);
    console.log(`Preparing ${targetCount} optimized WebP images...`);
    console.log(`Target width: ${TARGET_WIDTH}px`);
    console.log(`WebP quality: ${WEBP_QUALITY}`);
    console.log(`Concurrency limit: ${CONCURRENCY_LIMIT}`);

    clearOldGeneratedPoolImages();

    let totalOriginalSize = 0;
    let totalOptimizedSize = 0;
    let completedCount = 0;

    const results = await runWithConcurrency(
      selectedImages,
      CONCURRENCY_LIMIT,
      async (rawFilename, index) => {
        const inputPath = path.join(RAW_IMAGES_DIR, rawFilename);

        const outputFilename = `${IMAGE_POOL_PREFIX}${padNumber(
          index + 1
        )}${IMAGE_POOL_EXTENSION}`;

        const optimizationResult = await optimizeImageToWebp({
          input: inputPath,
          outputDirectory: PEOPLE_UPLOAD_DIR,
          outputFilename,
          width: TARGET_WIDTH,
          quality: WEBP_QUALITY,
          keepAspectRatio: true
        });

        completedCount++;

        totalOriginalSize += optimizationResult.originalSize;
        totalOptimizedSize += optimizationResult.optimizedSize;

        if (completedCount % 50 === 0 || completedCount === targetCount) {
          console.log(`Optimized ${completedCount}/${targetCount}`);
        }

        return {
          rawFilename,
          outputFilename,
          ...optimizationResult
        };
      }
    );

    const failedItems = results.filter((item) => !item.success);

    if (failedItems.length > 0) {
      console.log(`Failed images: ${failedItems.length}`);

      failedItems.slice(0, 10).forEach((item, index) => {
        console.log(
          `Failure ${index + 1}: ${item.error.message}`
        );
      });

      throw new Error(
        "Some images failed during optimization. Check the logs above."
      );
    }

    const savedBytes = totalOriginalSize - totalOptimizedSize;

    const savingPercent = totalOriginalSize > 0
      ? ((1 - totalOptimizedSize / totalOriginalSize) * 100).toFixed(2)
      : "0.00";

    console.log("");
    console.log("Image pool prepared successfully.");
    console.log(`Output folder: ${PEOPLE_UPLOAD_DIR}`);
    console.log("");
    console.log("Optimization summary:");
    console.log(`Original total size: ${formatBytes(totalOriginalSize)}`);
    console.log(`Optimized total size: ${formatBytes(totalOptimizedSize)}`);
    console.log(`Saved size: ${formatBytes(savedBytes)}`);
    console.log(`Saving percent: ${savingPercent}%`);
  } catch (error) {
    console.error("Image pool preparation failed:", error.message);
    process.exit(1);
  }
};

prepareImagePool();