
const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// Serve uploaded images
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// Connect MongoDB
connectDB();

// API test route
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Library & Bookstore API is running!"
    });
});

// Book routes
app.use("/api/books", require("./routes/bookRoutes"));

// Handle invalid API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(err instanceof require("multer").MulterError ? 400 : 500)
        .json({
            success: false,
            message: err.message || "Internal server error"
        });
});

// Start server
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
