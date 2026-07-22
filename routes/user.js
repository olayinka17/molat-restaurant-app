const express = require("express");
const userController = require("../controller/userController");
const authController = require("../controller/authController");

const Router = express.Router();
Router.post("/signup", authController.signUp);
Router.post("/login", authController.logIn);
Router.get("/logout", authController.logOut);
Router.post("/forgotPassword", authController.forgotPassword);
Router.patch("/resetPassword/:token", authController.resetPassword);

Router.use(authController.protect);

Router.patch("/updateMyPassword", authController.updatePassword);

Router.get("/me", userController.getMe, userController.getUserById);
Router.patch(
  "/updateMe",
  userController.uploadUserPhoto,
  userController.resizeUserPhoto,
  userController.updateMe
);
Router.delete("/deleteMe", userController.deleteMe);

Router.use(authController.restrictTo("admin"));

Router.get("/", userController.getAllUsers);
Router.get("/:id", userController.getUserById);
Router.post("/", userController.addUser);
Router.put("/:id", userController.updateUser);
Router.delete("/:id", userController.deleteUser);

module.exports = Router;
