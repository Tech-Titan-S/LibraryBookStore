
const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Book = require("../models/Book");

// Image storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

// Allow image files only
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG and WEBP images are allowed!"));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Helper to delete old images
const deleteImage = (imagePath) => {
    if (!imagePath) return;

    const filename = path.basename(imagePath);
    const fullPath = path.join(
        __dirname,
        "..",
        "uploads",
        filename
    );

    if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
    }
};

// GET: Get all books
router.get("/", async (req, res) => {
    try {
        const { search, bookType, category, sort } = req.query;

        let filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { author: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } }
            ];
        }

        if (bookType) {
            filter.bookType = bookType;
        }

        if (category) {
            filter.category = category;
        }

        let sortOption = { createdAt: -1 };

        if (sort === "title") {
            sortOption = { title: 1 };
        } else if (sort === "priceLow") {
            sortOption = { price: 1 };
        } else if (sort === "priceHigh") {
            sortOption = { price: -1 };
        } else if (sort === "quantity") {
            sortOption = { quantity: -1 };
        }

        const books = await Book.find(filter).sort(sortOption);

        res.status(200).json({
            success: true,
            count: books.length,
            books
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET: Get one book by ID
router.get("/:id", async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        res.status(200).json({
            success: true,
            book
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid book ID"
        });
    }
});

// POST: Add a new book
router.post("/", upload.single("image"), async (req, res) => {
    try {
        const {
            title,
            author,
            category,
            price,
            quantity,
            bookType
        } = req.body;

        if (
            !title ||
            !author ||
            !category ||
            price === undefined ||
            price === "" ||
            quantity === undefined ||
            quantity === "" ||
            !bookType
        ) {
            if (req.file) deleteImage(req.file.filename);

            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields"
            });
        }

        const book = await Book.create({
            title,
            author,
            category,
            price: Number(price),
            quantity: Number(quantity),
            bookType,
            image: req.file
                ? `/uploads/${req.file.filename}`
                : ""
        });

        res.status(201).json({
            success: true,
            message: "Book added successfully!",
            book
        });

    } catch (error) {
        if (req.file) deleteImage(req.file.filename);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// PUT: Update a book
router.put("/:id", upload.single("image"), async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            if (req.file) deleteImage(req.file.filename);

            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        const {
            title,
            author,
            category,
            price,
            quantity,
            bookType
        } = req.body;

        if (title !== undefined) book.title = title;
        if (author !== undefined) book.author = author;
        if (category !== undefined) book.category = category;
        if (price !== undefined) book.price = Number(price);
        if (quantity !== undefined) book.quantity = Number(quantity);
        if (bookType !== undefined) book.bookType = bookType;

        if (req.file) {
            deleteImage(book.image);
            book.image = `/uploads/${req.file.filename}`;
        }

        await book.save();

        res.status(200).json({
            success: true,
            message: "Book updated successfully!",
            book
        });

    } catch (error) {
        if (req.file) deleteImage(req.file.filename);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE: Delete a book
router.delete("/:id", async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found"
            });
        }

        deleteImage(book.image);

        await book.deleteOne();

        res.status(200).json({
            success: true,
            message: "Book deleted successfully!"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
