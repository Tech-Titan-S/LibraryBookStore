const express = require("express");
const router = express.Router();
const multer = require("multer");
const { put, del } = require("@vercel/blob");

const Book = require("../models/Book");

// Keep the image in memory (Vercel cannot write to uploads/)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/png", "image/webp"];
        if (allowed.includes(file.mimetype)) return cb(null, true);
        cb(new Error("Only JPG, PNG and WEBP images are allowed!"));
    }
});

// Upload to Vercel Blob and return the public URL
const saveImage = async (file) => {
    const blob = await put(`books/${file.originalname}`, file.buffer, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.mimetype
    });
    return blob.url;
};

// Delete a Blob image (a failure here must not break the request)
const deleteImage = async (url) => {
    if (!url || !url.startsWith("http")) return;
    try {
        await del(url);
    } catch (error) {
        console.error("Image delete error:", error.message);
    }
};

const fail = (res, status, message) =>
    res.status(status).json({ success: false, message });

// GET: all books
router.get("/", async (req, res) => {
    try {
        const { search, bookType, category, sort } = req.query;
        const filter = {};

        if (search) {
            filter.$or = ["title", "author", "category"].map((field) => ({
                [field]: { $regex: search, $options: "i" }
            }));
        }
        if (bookType) filter.bookType = bookType;
        if (category) filter.category = category;

        const sorts = {
            title: { title: 1 },
            priceLow: { price: 1 },
            priceHigh: { price: -1 },
            quantity: { quantity: -1 }
        };

        const books = await Book.find(filter).sort(sorts[sort] || { createdAt: -1 });
        res.json({ success: true, count: books.length, books });
    } catch (error) {
        fail(res, 500, error.message);
    }
});

// GET: one book
router.get("/:id", async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return fail(res, 404, "Book not found");
        res.json({ success: true, book });
    } catch (error) {
        fail(res, 400, "Invalid book ID");
    }
});

// POST: add a book
router.post("/", upload.single("image"), async (req, res) => {
    let imageUrl = "";
    try {
        const { title, author, category, price, quantity, bookType } = req.body;
        const required = [title, author, category, price, quantity, bookType];

        if (required.some((value) => value === undefined || value === "")) {
            return fail(res, 400, "Please fill in all required fields");
        }

        if (req.file) imageUrl = await saveImage(req.file);

        const book = await Book.create({
            title,
            author,
            category,
            price: Number(price),
            quantity: Number(quantity),
            bookType,
            image: imageUrl
        });

        res.status(201).json({ success: true, message: "Book added successfully!", book });
    } catch (error) {
        await deleteImage(imageUrl);
        fail(res, 400, error.message);
    }
});

// PUT: update a book
router.put("/:id", upload.single("image"), async (req, res) => {
    let newUrl = "";
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return fail(res, 404, "Book not found");

        for (const field of ["title", "author", "category", "bookType"]) {
            if (req.body[field] !== undefined) book[field] = req.body[field];
        }
        for (const field of ["price", "quantity"]) {
            if (req.body[field] !== undefined) book[field] = Number(req.body[field]);
        }

        const oldUrl = book.image;
        if (req.file) {
            newUrl = await saveImage(req.file);
            book.image = newUrl;
        }

        await book.save();
        if (newUrl) await deleteImage(oldUrl);

        res.json({ success: true, message: "Book updated successfully!", book });
    } catch (error) {
        await deleteImage(newUrl);
        fail(res, 400, error.message);
    }
});

// DELETE: delete a book
router.delete("/:id", async (req, res) => {
    try {
        const book = await Book.findByIdAndDelete(req.params.id);
        if (!book) return fail(res, 404, "Book not found");

        await deleteImage(book.image);
        res.json({ success: true, message: "Book deleted successfully!" });
    } catch (error) {
        fail(res, 400, error.message);
    }
});

module.exports = router;