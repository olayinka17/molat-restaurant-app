const express = require("express");
const menuController = require("../controller/menuController");
const authController = require("../controller/authController");
const reviewRouter = require("../routes/review");

const MenuRouter = express.Router();

MenuRouter.use("/:menuId/reviews", reviewRouter);

MenuRouter.get(
  "/top-2-menu",
  menuController.aliasTopMenu,
  menuController.getAllMenu
);
MenuRouter.get("/menu-stats", menuController.getMenuStats);
MenuRouter.get(
  "/menu-by-categories/:category",
  menuController.getMenuByCategory
);

// MenuRouter.get(
//   "/menu-within/:distance/center/:latlng/unit/:unit",
//   menuController.getMenuWithin
// );
MenuRouter.get("/", menuController.getAllMenu);
MenuRouter.get("/:id", menuController.getMenuByID);
MenuRouter.post(
  "/",
  authController.protect,
  authController.restrictTo("admin", "head-chef"),
  menuController.addMenu
);
MenuRouter.put(
  "/:id",
  authController.protect,
  authController.restrictTo("admin", "head-chef"),
  menuController.updateByID
);
MenuRouter.delete(
  "/:id",
  authController.protect,
  authController.restrictTo("admin"),
  menuController.deleteByID
);

// MenuRouter.post(
//   "/:menuId/reviews",
//   authController.protect,
//   authController.restrictTo("user"),
//   reviewController.addReview
// );

module.exports = MenuRouter;
