const Review = require("../models/review");
// const catchAsync = require("../utitlities/catchAsync");
const CustomError = require("../utils/customError");
const factory = require("../controller/handlerFactory");

const getAllReviews = factory.getAll(Review);
// const getAllReviews = catchAsync(async (req, res, next) => {
//   let filter = {};
//   if (req.params.menuId) filter = { menu: req.params.menuId };

//   const reviews = await Review.find(filter);
//   res.status(200).json({
//     status: "success",
//     data: {
//       reviews,
//     },
//   });
// });

const getReviewByID = factory.getOne(Review);

const setMenuUserIds = (req, res, next) => {
  // allow nested routes
  const reviewInfo = req.body;
  if (!reviewInfo.menu) reviewInfo.menu = req.params.menuId;
  if (!reviewInfo.user) reviewInfo.user = req.user.id;
  next();
};

const addReview = factory.createOne(Review);

const updateReviewByID = factory.updateOne(Review);

const deleteReviewByID = factory.deleteOne(Review);

module.exports = {
  getAllReviews,
  getReviewByID,
  setMenuUserIds,
  addReview,
  updateReviewByID,
  deleteReviewByID,
};
