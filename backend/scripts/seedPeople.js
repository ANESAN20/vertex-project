const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config();

const Person = require("../models/Person");

const firstNames = [
  "Ahmet", "Mehmet", "Ali", "Veli", "Hasan", "Hüseyin", "Mustafa", "Emir",
  "Enes", "Burak", "Kerem", "Mert", "Yusuf", "Eren", "Arda", "Kaan",
  "Ayşe", "Fatma", "Elif", "Zeynep", "Merve", "Esra", "İrem", "Büşra",
  "Sude", "Derya", "Selin", "Ceren", "Ece", "Naz", "Melis", "Beyza"
];

const lastNames = [
  "Yılmaz", "Kaya", "Demir", "Çelik", "Şahin", "Yıldız", "Yıldırım",
  "Öztürk", "Aydın", "Özdemir", "Arslan", "Doğan", "Kılıç", "Aslan",
  "Çetin", "Kara", "Koç", "Kurt", "Özkan", "Şimşek", "Polat", "Aksoy"
];

const PEOPLE_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "people");

const getRandomItem = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

const getRandomBirthDate = () => {
  const start = new Date(1970, 0, 1).getTime();
  const end = new Date(2006, 11, 31).getTime();

  const randomTime = start + Math.random() * (end - start);

  return new Date(randomTime);
};

const getImagePool = () => {
  if (!fs.existsSync(PEOPLE_UPLOAD_DIR)) {
    throw new Error(
      "uploads/people folder does not exist. Run npm run prepare:images first."
    );
  }

  const imagePool = fs
    .readdirSync(PEOPLE_UPLOAD_DIR)
    .filter((file) => {
      return file.startsWith("image-") && file.endsWith(".webp");
    })
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => `/uploads/people/${file}`);

  if (imagePool.length === 0) {
    throw new Error(
      "No optimized image pool found. Run npm run prepare:images first."
    );
  }

  return imagePool;
};

const generatePerson = (imagePool) => {
  return {
    firstName: getRandomItem(firstNames),
    lastName: getRandomItem(lastNames),
    birthDate: getRandomBirthDate(),
    image: getRandomItem(imagePool),
    imageUpdatedAt: new Date()
  };
};

const seedPeople = async () => {
  try {
    const countArg = process.argv[2];
    const shouldReset = process.argv.includes("--reset");

    const totalCount = Number(countArg) || 1000;
    const batchSize = 5000;

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined in .env file");
    }

    const imagePool = getImagePool();

    console.log(`Image pool found: ${imagePool.length} optimized images`);

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected for seed script.");

    if (shouldReset) {
      console.log("Deleting existing people records...");
      await Person.deleteMany({});
      console.log("Existing people records deleted.");
    }

    let insertedCount = 0;

    while (insertedCount < totalCount) {
      const currentBatchSize = Math.min(batchSize, totalCount - insertedCount);

      const people = [];

      for (let i = 0; i < currentBatchSize; i++) {
        people.push(generatePerson(imagePool));
      }

      await Person.insertMany(people, { ordered: false });

      insertedCount += currentBatchSize;

      console.log(`Inserted ${insertedCount}/${totalCount} people`);
    }

    const finalCount = await Person.countDocuments();

    console.log("Seed completed successfully.");
    console.log(`Total people in database: ${finalCount}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedPeople();