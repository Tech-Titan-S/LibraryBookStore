
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Book = require("./models/Book");

const sampleBooks = [
    {
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction",
        price: 1200,
        quantity: 15,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQpgiK3Nrd7IAP-2jF77WV0FkzfUL2TAM9jEDFljO6tg&s=10"
    },
    {
        title: "Atomic Habits",
        author: "James Clear",
        category: "Self Help",
        price: 1800,
        quantity: 20,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYQCtA8YO77m8WYvBZdvA6-RO-yjSt7UfuNu_s4F1DJA&s=10"
    },
    {
        title: "Rich Dad Poor Dad",
        author: "Robert Kiyosaki",
        category: "Finance",
        price: 1500,
        quantity: 12,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrCMvj3ec8OwDohxhtegRjkmWO3uFRijMjGeHlEtriFQ&s=10"
    },
    {
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        category: "Computer Science",
        price: 3500,
        quantity: 8,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR90wFJIbwIBKOCOGHEt4ufLxwloMynJO1BRsSdhnHCFw&s=10"
    },
    {
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        category: "Science",
        price: 2200,
        quantity: 10,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSSLqYc3OCSNXTzsTeOK-iGr4PpZnZhl4niN2wjkBGN_g&s=10"
    },
    {
        title: "Pride and Prejudice",
        author: "Jane Austen",
        category: "Literature",
        price: 1000,
        quantity: 18,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYKhHkhReqMmo40qaW2hmUwZMWPuGINdBwcecpMNMflA&s=10"
    },
    {
        title: "The Psychology of Money",
        author: "Morgan Housel",
        category: "Finance",
        price: 1600,
        quantity: 14,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWc2Y9goi01hL3-4Il_9pv6sXxTgqkN4N_f6Zv5QNysQ&s"
    },
    {
        title: "Clean Code",
        author: "Robert C. Martin",
        category: "Computer Science",
        price: 2800,
        quantity: 7,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHMaNmP7RZD_T9kk4MMV8i6VzxA01DSuIe5iBhf6pPgw&s=10"
    },
    {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        category: "Fiction",
        price: 1100,
        quantity: 16,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDQqEmFsHKrSZ2FjnjT3O7fBQldLXWsUiMlvf8i3K6KQ&s=10"
    },
    {
        title: "Wings of Fire",
        author: "A.P.J. Abdul Kalam",
        category: "Biography",
        price: 1400,
        quantity: 11,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmJloQyczNzIHyrjBfFOJQ4dWqMrmprlSmC86XtFoWCQ&s=10"
    },
    {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        category: "Fiction",
        price: 1300,
        quantity: 9,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvfuVkYyH5FzZTdJNMI952nm0GfCpY3TYKdA0mSiMe1Q&s=10"
    },
    {
        title: "The 7 Habits of Highly Effective People",
        author: "Stephen R. Covey",
        category: "Self Help",
        price: 2000,
        quantity: 13,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTW2lq2QyuhjMt2u5fEKs1Uw1o3iIuaj5fT6Klx_toVlQ&s"
    },
    {
        title: "The Theory of Everything",
        author: "Stephen Hawking",
        category: "Science",
        price: 1900,
        quantity: 6,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYKhHkhReqMmo40qaW2hmUwZMWPuGINdBwcecpMNMflA&s=10"
    },
    {
        title: "Harry Potter and the Philosopher's Stone",
        author: "J.K. Rowling",
        category: "Fantasy",
        price: 2500,
        quantity: 17,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSXTftU19Den_rXPpTPs7bgh8JOsCctU2TkPDKLklh_lw&s=10"
    },
    {
        title: "The Kite Runner",
        author: "Khaled Hosseini",
        category: "Fiction",
        price: 1700,
        quantity: 10,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkb717OHG7SNfpCNGApusPLyDLQgVM3MEvKscq0T6rFA&s=10"
    },
    {
        title: "Sapiens",
        author: "Yuval Noah Harari",
        category: "History",
        price: 2300,
        quantity: 8,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIB4xFWNW5kDyODl3dITPQow_3ZWCDw3G-zMpyl8ac1w&s"
    },
    {
        title: "The Lean Startup",
        author: "Eric Ries",
        category: "Business",
        price: 2100,
        quantity: 12,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIYGq2hOrEVwte-KmKS-asCF9p8wglZwnLIZtEDhTRGA&s=10"
    },
    {
        title: "Computer Networking: A Top-Down Approach",
        author: "James Kurose",
        category: "Computer Science",
        price: 3200,
        quantity: 5,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIXygS1pOyIExl82kLkNJJ9fsyfNvSVLcuJi3-8OudIQ&s=10"
    },
    {
        title: "The Diary of a Young Girl",
        author: "Anne Frank",
        category: "Biography",
        price: 1250,
        quantity: 14,
        bookType: "Library",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-a_sf_rJJoeGXGuyhxwc9FLy-W3PIXjc1_XLC2jnzEQ&s=10"
    },
    {
        title: "Think and Grow Rich",
        author: "Napoleon Hill",
        category: "Personal Development",
        price: 1450,
        quantity: 19,
        bookType: "Bookstore",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwiMV3gE044_P_gMgb-EytL1-t1JoizPnyHYSof6Epyg&s=10"
    }
];

const seedDatabase = async () => {
    try {
        await connectDB();
        await Promise.all(sampleBooks.map(book => new Book(book).validate()));

        // Clear existing books
        await Book.deleteMany({});

        // Insert 20 sample books
        await Book.insertMany(sampleBooks);

        console.log("=================================");
        console.log("Database seeded successfully!");
        console.log(`Total books inserted: ${sampleBooks.length}`);
        console.log("=================================");

        await mongoose.connection.close();
        process.exit(0);

    } catch (error) {
        console.error("Seeding Error:", error.message);

        await mongoose.connection.close();
        process.exit(1);
    }
};

seedDatabase();


