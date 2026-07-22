const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const OrderSchema = new Schema({
  createdAt: {
    type: Date,
    default: Date.now(),
  },
  
});
