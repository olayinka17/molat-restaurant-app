const express = require("express");
const reviewController = require("../controller/reviewController");
const authController = require("../controller/authController");

const reviewRouter = express.Router({ mergeParams: true });

reviewRouter.use(authController.protect);

reviewRouter.get("/", reviewController.getAllReviews);
reviewRouter.get("/:id", reviewController.getReviewByID);
reviewRouter.post(
  "/",
  authController.restrictTo("user"),
  reviewController.setMenuUserIds,
  reviewController.addReview
);
reviewRouter.put(
  "/:id",
  authController.restrictTo("user", "admin"),
  reviewController.updateReviewByID
);
reviewRouter.delete(
  "/:id",
  authController.restrictTo("user", "admin"),
  reviewController.deleteReviewByID
);

module.exports = reviewRouter;
