const express = require("express");
const cors = require("cors");

console.log("RUNNING SERVER FROM:", __dirname);

// Import routes
const studentRoutes = require("./routes/studentRoutes");
const questionRoutes = require("./routes/questionRoutes");
const attemptRoutes = require("./routes/attemptRoutes");
const adminRoutes = require("./routes/adminRoutes");
console.log("ROUTES LOADED");

// DB connection (must exist)
const db = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", studentRoutes);
app.use("/api", questionRoutes);
app.use("/api", attemptRoutes);
app.use("/api/admin", adminRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Smart Entry Test System Backend is Running 🚀");
});

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});