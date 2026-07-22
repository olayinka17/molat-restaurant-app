const express = require("express");
const restaurantController = require("../controller/restaurantController");
const authController = require("../controller/authController");

const RestaurantRouter = express.Router();

RestaurantRouter.get("/", restaurantController.getRestaurantInfo);
RestaurantRouter.put(
  "/",
  authController.protect,
  authController.restrictTo("admin"),
  restaurantController.uploadRestaurantImages,
  restaurantController.resizeRestaurantImages,
  restaurantController.updateRestaurantInfo
);
// RestaurantRouter.get(
//   "/restaurant-within/:distance/center/:latlng/unit/:unit",
//   restaurantController.getResturantWithin
// );
RestaurantRouter.get(
  "/distance/:latlng/unit/:unit",
  restaurantController.getDistances
);
module.exports = RestaurantRouter;
