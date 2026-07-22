const mongoose = require("mongoose");
const MealType = require("./mealType");
const Schema = mongoose.Schema;

const MenuItemSchema = new Schema(
  {
    item_name: {
      type: String,
      required: true,
      unique: true, //[true, "name must be unique"],
      trim: true,
      minLength: [2, "Item name should not be less than 2 characters"],
      maxLength: [100, "Item name should not be more than 100 characters"],
    },
    ratingsAverage: {
      type: Number,
      defualt: 4.5,
      min: [1, "Rating must be above 1.0"],
      max: [5, "Rating must be below 5.0"],
      set: (val) => Math.round(val * 10) / 10,
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },
    price: {
      type: Number,
      allowNull: false,
      required: true,
      min: [1, "Price should not be lower than $1"],
      max: [10000, "Price should not be more than $10000"],
    },
    category: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    createdAt: {
      type: Date,
      default: Date.now(),
      select: false,
    },
    updatedAt: {
      type: Date,
      default: Date.now(),
    },
    //   location: {
    //     // GeoJSON
    //       type: {
    //         type: String,
    //         default: "Point",
    //         enum: ["Point"],
    //       },
    //       coordinates: {
    //         type: [Number], // [longitude, latitude]
    //         required: true,
    //       },
    //       address: String,
    //       description: String,
    //  },
    chef: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "user",
      },
    ],
    mealType: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "mealType",
      },
    ],
    items: [
      {
        type: mongoose.Schema.ObjectId,
        ref: "menus",
      },
    ],
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

MenuItemSchema.index({ price: 1, category: 1 });

MenuItemSchema.virtual("priceInNaira").get(function () {
  return this.price * 1600;
});

MenuItemSchema.virtual("reviews", {
  ref: "reviews",
  foreignField: "menu",
  localField: "_id",
});

//query middleware
MenuItemSchema.pre(/^find/, function (next) {
  this.find({ category: { $ne: "" } });
  next();
});

MenuItemSchema.pre(/^find/, function (next) {
  this.populate({
    path: "chef",
    select: "-__v -passwordChangedAt",
  });
  next();
});
// aggregation middleware
MenuItemSchema.pre("aggregate", function (next) {
  this.pipeline().unshift({ $match: { category: { $ne: "Italian" } } });
  next();
});
module.exports = mongoose.model("menus", MenuItemSchema);
