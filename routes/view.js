const express = require("express");
const viewsController = require("../controller/viewsConrtoller");
const authController = require("../controller/authController");
const viewRouter = express.Router();

viewRouter.get("/", authController.isLoggedIn, viewsController.getOverview);

viewRouter.get("/menu", authController.isLoggedIn, viewsController.getAllMenu);

viewRouter.get(
  "/menu/:slug",
  authController.isLoggedIn,
  viewsController.getMenuByMealType
);
viewRouter.get("/login", viewsController.getLoginForm);
viewRouter.get("/me", authController.protect, viewsController.getAccount);
viewRouter.get("/signup", viewsController.getsignupForm);
module.exports = viewRouter;
