const APIFeatures = require("../utils/apiFeatures");
const catchAsync = require("../utils/catchAsync");
const CustomError = require("../utils/customError");

const getAll = (Model) =>
  catchAsync(async (req, res, next) => {
    // to allow for nested GET reviews on menu
    let filter = {};
    if (req.params.menuId) filter = { menu: req.params.menuId };

    const features = new APIFeatures(
      Model.find(filter),
      req.customQuery || req.query
    )
      .filter()
      .sort()
      .limitingFields()
      .paginate();
    const doc = await features.query;
    
    res.status(200).json({
      message: "success",
      data: doc,
    });
  });

const getOne = (Model, popOptions) =>
  catchAsync(async (req, res, next) => {
    const id = req.params.id;
    let query = Model.findById(id);
    if (popOptions) query = query.populate(popOptions);
    const doc = await query;

    if (!doc) {
      return next(new CustomError("Specified ID not found", 404));
    }
    res.status(200).json({
      status: "Success",
      data: doc,
    });
  });

const createOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const docInfo = req.body;
    docInfo.updatedAt = new Date();
    const doc = await Model.create(docInfo);
    res.status(201).json({
      status: "Success",
      data: doc,
    });
  });

const updateOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const id = req.params.id;
    const docInfo = req.body;
    docInfo.updatedAt = new Date();
    const doc = await Model.findByIdAndUpdate(id, docInfo, {
      new: true,
      runValidators: true,
    });
    if (!doc) {
      return next(new CustomError("Specified ID not found", 404));
    }
    res.status(200).json({
      status: "Success",
      data: docInfo,
    });
  });

const deleteOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const id = req.params.id;
    const doc = await Model.findByIdAndDelete(id);
    if (!doc) {
      return next(new CustomError("Specified ID not found", 404));
    }
    res.status(200).json({
      status: "success",
    });
  });

module.exports = {
  getAll,
  getOne,
  createOne,
  deleteOne,
  updateOne,
};
