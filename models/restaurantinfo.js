const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const restaurantInfoSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  slogan: {
    type: String,
    required: true,
  },
  location: {
    // GeoJSON
    type: {
      type: String,
      default: "Point",
      enum: ["Point"],
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  },
  address: String,
  description: String,
  phone: String,
  email: String,
  imageCover: String,
  images: [String],
  menuOverview: String,
  menuOverviewDescription: {
    type: String,
  },
});
restaurantInfoSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("restaurant", restaurantInfoSchema);
