const express = require("express");
const cors = require("cors");

const Student = require("./models/Student");
const errorHandler = require("./middlewares/error.middleware");

const userRoutes = require("./routes/user.routes");
const productRoutes = require("./routes/product.routes");
const studentRoutes = require("./routes/student.routes");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger/swagger");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const path = require("path");

app.use("/uploads", express.static("src/uploads"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Home Route
app.get("/", (req, res) => {
  res.send("Backend is running...");
});

// User Routes
app.use("/api/users", userRoutes);

// Product Routes
app.use("/api/products", productRoutes);

// Student Routes
app.use("/api/students", studentRoutes);

// Temporary Route to Create a Student
app.get("/create-student", async (req, res) => {
  try {
    const student = await Student.create({
      name: "Krish Patel",
      email: "krish@example.com",
      course: "Full Stack Development",
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

app.use(errorHandler);

module.exports = app;