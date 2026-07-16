const { errorHandler } = require("./middlewares/errorMiddleware");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const peopleRoutes = require("./routes/peopleRoutes");


const app = express();

// Database connection
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Static uploads folder
app.use(
  "/uploads",
  express.static("uploads", {
    maxAge: "30d",
    immutable: true
  })
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/people", peopleRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "API is running",
    project: "Vertex Project Web App",
    database: "MongoDB connection configured"
  });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});