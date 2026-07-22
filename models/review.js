const mongoose = require("mongoose");
const Menu = require("./menu");

const Schema = mongoose.Schema;

const ReviewSchema = new Schema(
  {
    reviews: {
      type: String,
      required: [true, "review can not be empty!"],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    menu: {
      type: mongoose.Schema.ObjectId,
      ref: "menus",
      required: [true, "Review must belong to a tour"],
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "user",
      required: [true, "Review must belong to a user"],
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

ReviewSchema.index({ menu: 1, user: 1 }, { unique: true });

ReviewSchema.pre(/^find/, function (next) {
  // this.populate({
  //   path: "menu",
  //   select: "item_name",
  // }).populate({
  //   path: "user",
  //   select: "name photo",
  // });

  this.populate({
    path: "user",
    select: "firstName photo",
  });
  next();
});

ReviewSchema.statics.calcAverageRatings = async function (menuID) {
  console.log(menuID);
  const stats = await this.aggregate([
    {
      $match: { menu: menuID },
    },
    {
      $group: {
        _id: "$menu",
        numRating: { $sum: 1 },
        avgRating: { $avg: "$rating" },
      },
    },
  ]);

  if (stats.length > 0) {
    await Menu.findByIdAndUpdate(menuID, {
      ratingsAverage: stats[0].avgRating,
      ratingsQuantity: stats[0].numRating,
    });
  } else {
    await Menu.findByIdAndUpdate(menuID, {
      ratingsAverage: 4.5,
      ratingsQuantity: 0,
    });
  }
};

ReviewSchema.post("save", function () {
  // this points to current review being saved
  this.constructor.calcAverageRatings(this.menu);
});

// ReviewSchema.pre(/^findOneAnd/, async function (next) {
//   this.r = await this.findOne();
//   console.log(this.r);
//   next();
// });

ReviewSchema.post(/^findOneAnd/, async function (doc) {
  if (doc) await doc.constructor.calcAverageRatings(doc.menu);
});

module.exports = mongoose.model("reviews", ReviewSchema);
