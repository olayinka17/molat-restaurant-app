const mongoose = require("mongoose");
require("dotenv").config();

MONGO_URI = process.env.MONGO_URI;

function connectToMongoDB() {
  mongoose.connect(MONGO_URI);

  mongoose.connection.on("connected", () => {
    console.log("connection to the database successful");
  });
  mongoose.connection.on("error", () => {
    console.log("Unable to connect to the database");
  });
}

module.exports = {
  connectToMongoDB,
};
