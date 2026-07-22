const MealType = require("../models/mealType");
const factory = require("./handlerFactory");

const getallMealType = factory.getAll(MealType);
const addMealType = factory.createOne(MealType);
const updateMealType = factory.updateOne(MealType);
const deleteMealType = factory.deleteOne(MealType);

module.exports = {
  getallMealType,
  addMealType,
  updateMealType,
  deleteMealType,
};
