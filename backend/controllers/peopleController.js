const path = require("path");
const mongoose = require("mongoose");
const Person = require("../models/Person");

const {
  createWebpFilename,
  optimizeImageToWebp,
  getPublicUploadPath,
  deleteUploadByPublicPath
} = require("../utils/imageOptimizer");

const PEOPLE_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "people");

const getPeopleStatus = async (req, res) => {
  try {
    const count = await Person.countDocuments();

    return res.status(200).json({
      message: "People API is working",
      totalPeople: count
    });
  } catch (error) {
    return res.status(500).json({
      message: "People status failed",
      error: error.message
    });
  }
};

const getPeople = async (req, res) => {
  try {
    const limitFromQuery = Number(req.query.limit) || 50;
    const limit = Math.min(Math.max(limitFromQuery, 1), 100);

    const cursor = req.query.cursor;

    const query = {};

    if (cursor) {
      if (!mongoose.Types.ObjectId.isValid(cursor)) {
        return res.status(400).json({
          message: "Invalid cursor"
        });
      }

      query._id = {
        $gt: cursor
      };
    }

    const people = await Person.find(query)
      .sort({ _id: 1 })
      .limit(limit + 1)
      .select("firstName lastName birthDate image imageUpdatedAt")
      .lean();

    const hasMore = people.length > limit;
    const data = hasMore ? people.slice(0, limit) : people;

    const nextCursor = hasMore ? data[data.length - 1]._id : null;

    return res.status(200).json({
      data,
      pagination: {
        limit,
        returned: data.length,
        hasMore,
        nextCursor
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "People list failed",
      error: error.message
    });
  }
};

const updatePersonImage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid person id"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Image file is required"
      });
    }

    const person = await Person.findById(id);

    if (!person) {
      return res.status(404).json({
        message: "Person not found"
      });
    }

    const oldImage = person.image;

    const outputFilename = createWebpFilename("person");

    const optimization = await optimizeImageToWebp({
      input: req.file.buffer,
      outputDirectory: PEOPLE_UPLOAD_DIR,
      outputFilename,
      width: 512,
      quality: 80,
      keepAspectRatio: true
    });

    const imagePath = getPublicUploadPath("people", outputFilename);

    person.image = imagePath;
    person.imageUpdatedAt = new Date();

    await person.save();

    deleteUploadByPublicPath(oldImage, "people", ["person-"]);

    return res.status(200).json({
      message: "Person image updated successfully",
      person: {
        _id: person._id,
        firstName: person.firstName,
        lastName: person.lastName,
        birthDate: person.birthDate,
        image: person.image,
        imageUpdatedAt: person.imageUpdatedAt
      },
      imageOptimization: {
        originalSize: optimization.originalSize,
        optimizedSize: optimization.optimizedSize,
        savedBytes: optimization.savedBytes,
        savingPercent: optimization.savingPercent
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: "Person image update failed",
      error: error.message
    });
  }
};

module.exports = {
  getPeopleStatus,
  getPeople,
  updatePersonImage
};