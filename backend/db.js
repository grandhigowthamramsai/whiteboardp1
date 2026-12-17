const mongoose = require("mongoose");
require("dotenv").config();
const connectToDatabase = async () => {
  try {
    const url = process.env.DB_URL;
    await mongoose.connect(url);

    console.log("Connected");

  } catch (err) {
    console.error("Error ", err.message);
  }
};

module.exports = connectToDatabase;