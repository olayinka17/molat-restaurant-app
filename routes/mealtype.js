const express = require("express");
const mealTypeController = require("../controller/mealType");

const MealRouter = express.Router();

MealRouter.get("/", mealTypeController.getallMealType);
MealRouter.post("/", mealTypeController.addMealType);
MealRouter.put("/:id", mealTypeController.updateMealType);
MealRouter.delete("/:id", mealTypeController.deleteMealType);

module.exports = MealRouter;
