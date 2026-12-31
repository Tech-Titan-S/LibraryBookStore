
"use strict";

// ==========================================
// 1. ELEMENTS
// ==========================================

const API_URL = "/api/books";

const bookForm = document.getElementById("bookForm");
const imageInput = document.getElementById("image");
const previewImage = document.getElementById("previewImage");
const booksContainer = document.getElementById("booksContainer");

const submitBookBtn = document.getElementById("submitBookBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");

let books = [];
let editingBookId = null;
let previewURL = null;


// ==========================================
// 2. LIVE DATE AND TIME
// ==========================================

function updateDateTime() {
    const dateElement = document.getElementById("currentDateTime");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleString();
    }
}

updateDateTime();
setInterval(updateDateTime, 1000);


// ==========================================
// 3. API HELPER
// ==========================================

async function apiRequest(url, options = {}) {

    const response = await fetch(url, options);

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Invalid response received from server.");
    }

    if (!response.ok) {
        throw new Error(
            result.message || "Something went wrong."
        );
    }

    return result;
}


// ==========================================
// 4. IMAGE PREVIEW
// ==========================================

imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    if (file) {

        previewURL = URL.createObjectURL(file);

        previewImage.src = previewURL;
        previewImage.style.display = "block";

    } else {

        previewImage.removeAttribute("src");
        previewImage.style.display = "none";

    }

});


// ==========================================
// 5. DISPLAY BOOKS
// ==========================================

function displayBooks(bookData) {

    booksContainer.innerHTML = "";

    if (!bookData || bookData.length === 0) {

        booksContainer.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    No books available.
                </td>
            </tr>
        `;

        return;
    }

    bookData.forEach(book => {

        const row = document.createElement("tr");

        // Book image
        const imageCell = document.createElement("td");

        if (book.image) {

            const img = document.createElement("img");

            img.className = "book-image";
            img.alt = book.title;

            img.src = book.image.startsWith("http")
                ? book.image
                : book.image.startsWith("/")
                    ? book.image
                    : `/${book.image}`;

            imageCell.appendChild(img);

        } else {

            imageCell.textContent = "No image";

        }

        row.appendChild(imageCell);

        // Book information
        const values = [
            book.title,
            book.author,
            book.category,
            "PKR " + Number(book.price).toLocaleString(),
            book.quantity,
            book.bookType
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        // Action buttons
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = book._id;

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = book._id;

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        booksContainer.appendChild(row);

    });

}


// ==========================================
// 6. UPDATE DASHBOARD
// ==========================================

function updateDashboard(bookData) {

    document.getElementById("totalBooks").textContent =
        bookData.length;

    document.getElementById("totalStock").textContent =
        bookData.reduce(
            (total, book) => total + Number(book.quantity || 0),
            0
        );

    document.getElementById("storeBooks").textContent =
        bookData.filter(book =>
            book.bookType === "Bookstore" ||
            book.bookType === "Both"
        ).length;

    document.getElementById("libraryBooks").textContent =
        bookData.filter(book =>
            book.bookType === "Library" ||
            book.bookType === "Both"
        ).length;

}


// ==========================================
// 7. SEARCH AND SORT
// ==========================================

function filterAndDisplayBooks() {

    const searchValue = searchInput.value
        .trim()
        .toLowerCase();

    let filteredBooks = books.filter(book => {

        return (
            book.title.toLowerCase().includes(searchValue) ||
            book.author.toLowerCase().includes(searchValue) ||
            book.category.toLowerCase().includes(searchValue)
        );

    });

    const sortValue = sortSelect.value;

    switch (sortValue) {

        case "title":

            filteredBooks.sort((a, b) =>
                a.title.localeCompare(b.title)
            );

            break;

        case "priceLow":

            filteredBooks.sort((a, b) =>
                Number(a.price) - Number(b.price)
            );

            break;

        case "priceHigh":

            filteredBooks.sort((a, b) =>
                Number(b.price) - Number(a.price)
            );

            break;

        case "newest":

            filteredBooks.sort((a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            );

            break;

    }

    displayBooks(filteredBooks);

    // Always calculate statistics using all books.
    updateDashboard(books);

}

searchInput.addEventListener(
    "input",
    filterAndDisplayBooks
);

sortSelect.addEventListener(
    "change",
    filterAndDisplayBooks
);


// ==========================================
// 8. LOAD BOOKS FROM MONGODB
// ==========================================

async function loadBooks() {

    try {

        const result = await apiRequest(API_URL);

        // Backend returns { success, count, books }
        books = result.books || [];

        filterAndDisplayBooks();

        console.log("Books loaded successfully:", books.length);

    } catch (error) {

        console.error("Book loading error:", error.message);

        booksContainer.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    Unable to load books. Please check the server.
                </td>
            </tr>
        `;

    }

}


// ==========================================
// 9. RESET FORM
// ==========================================

function resetBookForm() {

    bookForm.reset();

    editingBookId = null;

    submitBookBtn.innerHTML =
        '<i class="fas fa-plus"></i> Add Book';

    cancelEditBtn.style.display = "none";

    previewImage.removeAttribute("src");
    previewImage.style.display = "none";

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    imageInput.value = "";

}


// ==========================================
// 10. ADD AND UPDATE BOOK
// ==========================================

bookForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const formData = new FormData();

    formData.append(
        "title",
        document.getElementById("title").value.trim()
    );

    formData.append(
        "author",
        document.getElementById("author").value.trim()
    );

    formData.append(
        "category",
        document.getElementById("category").value
    );

    formData.append(
        "price",
        document.getElementById("price").value
    );

    formData.append(
        "quantity",
        document.getElementById("quantity").value
    );

    formData.append(
        "bookType",
        document.getElementById("bookType").value
    );

    const image = imageInput.files[0];

    if (image) {
        formData.append("image", image);
    }

    const isEditing = editingBookId !== null;

    const url = isEditing
        ? `${API_URL}/${editingBookId}`
        : API_URL;

    const method = isEditing ? "PUT" : "POST";

    try {

        submitBookBtn.disabled = true;

        submitBookBtn.textContent = isEditing
            ? "Updating..."
            : "Adding...";

        const result = await apiRequest(url, {
            method,
            body: formData
        });

        alert(
            result.message ||
            (isEditing
                ? "Book updated successfully!"
                : "Book added successfully!")
        );

        resetBookForm();

        await loadBooks();

    } catch (error) {

        alert(error.message);

    } finally {

        submitBookBtn.disabled = false;

        if (editingBookId !== null) {
            submitBookBtn.textContent = "Update Book";
        } else {
            submitBookBtn.innerHTML =
                '<i class="fas fa-plus"></i> Add Book';
        }

    }

});


// ==========================================
// 11. EDIT BOOK
// ==========================================

function editBook(bookId) {

    const book = books.find(
        item => item._id === bookId
    );

    if (!book) {
        alert("Book not found!");
        return;
    }

    editingBookId = bookId;

    document.getElementById("title").value = book.title;
    document.getElementById("author").value = book.author;
    document.getElementById("category").value = book.category;
    document.getElementById("price").value = book.price;
    document.getElementById("quantity").value = book.quantity;
    document.getElementById("bookType").value = book.bookType;

    imageInput.value = "";

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    if (book.image) {

        previewImage.src = book.image.startsWith("http")
            ? book.image
            : book.image.startsWith("/")
                ? book.image
                : `/${book.image}`;

        previewImage.style.display = "block";

    } else {

        previewImage.removeAttribute("src");
        previewImage.style.display = "none";

    }

    submitBookBtn.innerHTML =
        '<i class="fas fa-save"></i> Update Book';

    cancelEditBtn.style.display = "inline-block";

    document.getElementById("addBook").scrollIntoView({
        behavior: "smooth"
    });

}


// ==========================================
// 12. DELETE BOOK
// ==========================================

async function deleteBook(bookId) {

    const book = books.find(
        item => item._id === bookId
    );

    if (!book) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${book.title}"?`
    );

    if (!confirmed) return;

    try {

        const result = await apiRequest(
            `${API_URL}/${bookId}`,
            {
                method: "DELETE"
            }
        );

        alert(result.message || "Book deleted successfully!");

        if (editingBookId === bookId) {
            resetBookForm();
        }

        await loadBooks();

    } catch (error) {

        alert(error.message);

    }

}


// ==========================================
// 13. BOOK TABLE ACTIONS
// ==========================================

booksContainer.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const bookId = button.dataset.id;

    if (button.dataset.action === "edit") {

        editBook(bookId);

    } else if (button.dataset.action === "delete") {

        deleteBook(bookId);

    }

});


// ==========================================
// 14. CANCEL EDIT
// ==========================================

cancelEditBtn.addEventListener("click", function () {

    resetBookForm();

});


// ==========================================
// 15. INITIALIZE APPLICATION
// ==========================================

loadBooks();

