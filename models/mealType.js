const mongoose = require("mongoose");
const slugify = require("slugify");
const mealTypeSchema = new mongoose.Schema({
  name: {
    type: String,
    enum: ["Dinner", "Lunch", "Combos"],
    required: [true, "Every Menu must have a meal type"],
  },
  description: {
    type: String,
  },
  slug: String,
});

mealTypeSchema.pre("save", function (next) {
  this.slug = slugify(this.name, { lower: true });
  next();
});

module.exports = mongoose.model("mealType", mealTypeSchema);
