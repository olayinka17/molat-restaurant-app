const Menu = require("../models/menu");
const catchAsync = require("../utils/catchAsync");
const CustomError = require("../utils/customError");
const factory = require("../controller/handlerFactory");

const aliasTopMenu = (req, res, next) => {
  req.customQuery = {
    limit: "2",
    sort: "price",
    fields: "item_name,description",
  };
  next();
};

const getAllMenu = factory.getAll(Menu);

const getMenuByID = factory.getOne(Menu, { path: "reviews" });

// const getMenuByID = catchAsync(async (req, res, next) => {
//   const id = req.params.id;
//   const menu = await Menu.findById(id).populate("reviews");
//   if (!menu) {
//     return next(new CustomError("Specified ID not found", 404));
//   }
//   res.status(200).json({
//     status: "Success",
//     data: menu,
//   });
// });

const addMenu = factory.createOne(Menu);

const updateByID = factory.updateOne(Menu);

const deleteByID = factory.deleteOne(Menu);

const getMenuStats = catchAsync(async (req, res, next) => {
  const stats = await Menu.aggregate([
    {
      $match: { price: { $gte: 5 } },
    },
    {
      $group: {
        _id: null, // we can set to anything we want to group by e.g by $difficulty or $category "_id: '$category'"
        numMenu: { $sum: 1 },
        totalPrice: { $sum: "$price" },
        avgPrice: { $avg: "$price" },
        minPrice: { $min: "$price" },
        maxPrice: { $max: "$price" },
      },
    },
    {
      $sort: { avgPrice: 1 },
    },
  ]);
  res.status(200).json({
    status: "success",
    data: stats,
  });
});

const getMenuByCategory = catchAsync(async (req, res, next) => {
  const category = req.params.category;
  const menus = await Menu.aggregate([
    // {
    // only work when it's an array
    //   $unwind: "$category",
    // },
    {
      $match: { category: category },
    },
    {
      $group: {
        _id: "$category",
        numMenu: { $sum: 1 },
        menus: { $push: "$item_name" },
      },
    },
    {
      $addFields: { category: "$_id" },
    },
    {
      $project: {
        _id: 0,
      },
    },
    {
      $sort: { numMenu: -1 },
    },
  ]);
  res.status(200).json({
    status: "success",
    data: menus,
  });
});

// const getMenuWithin = catchAsync(async (req, res, next) => {
//   const { distance, latlng, unit } = req.params;
//   const [lat, lng] = latlng.split(",");

//   const radius = unit === "mi" ? distance / 3963.2 : distance / 6378.1;

//   if (!lat || !lng) {
//     next(
//       new CustomError(
//         "Please provide latitude and longitude in the format lat, lng.",
//         400
//       )
//     );
//   }

//   const menus = await Menu.find({
//     locations: { $geoWithin: { $centerSphere: [[lng, lat], radius] } },
//   });
//   console.log(distance, lat, lng, unit);
//   res.status(200).json({
//     status: "Success",
//     data: {
//       data: menus,
//     },
//   });
// });

module.exports = {
  getAllMenu,
  getMenuByID,
  addMenu,
  updateByID,
  deleteByID,
  aliasTopMenu,
  getMenuStats,
  getMenuByCategory,
  // getMenuWithin,
};
