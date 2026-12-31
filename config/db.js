const mongoose = require("mongoose");

let connectionPromise = null;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined");
  }

  if (mongoose.connection.readyState === 1) return;

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI)
      .then(() => {
        console.log("HOST:", mongoose.connection.host);
        console.log("DB:", mongoose.connection.name);
      })
      .catch((error) => {
        connectionPromise = null;
        console.error("MongoDB Connection Error:", error.message);
        throw error;
      });
  }

  await connectionPromise;
};

module.exports = connectDB;
