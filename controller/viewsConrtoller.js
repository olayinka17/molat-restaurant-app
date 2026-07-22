const Restaurant = require("../models/restaurantinfo");
const Menu = require("../models/menu");
const MealType = require("../models/mealType");
const catchAsync = require("../utils/catchAsync");
const CustomError = require("../utils/customError");

const getOverview = catchAsync(async (req, res, next) => {
  // 1) Get restaurant data from collection
  const restaurant = await Restaurant.findOne();
  // 2) Build template

  // 3) render the template using restaurant data
  res.status(200).render("overview", {
    title: "Restaurant page",
    restaurant,
  });
});

const getAllMenu = catchAsync(async (req, res, next) => {
  const restaurant = await Restaurant.findOne();
  const mealTypes = await MealType.find();
  const menus = await Menu.aggregate([
    {
      $match: {
        category: { $not: /combo/i }, // Exclude categories containing 'combo' (case-insensitive)
      },
    },
    {
      $sort: {
        category: 1,
        price: -1,
      },
    },
    {
      $group: {
        _id: "$category",
        items: {
          $push: {
            name: "$item_name",
            price: "$price",
            description: "$description",
          },
        },
      },
    },
    // {
    //   $addFields: { category: "$_id" },
    // },
    {
      $project: { _id: 0, category: "$_id", items: 1 },
    },
    {
      $sort: { category: 1 },
    },
  ]);

  res.status(200).render("menu", {
    title: "all menu",
    menus,
    restaurant,
    mealTypes,
  });
});

const getMenuByMealType = catchAsync(async (req, res, next) => {
  const mealType = await MealType.findOne({ slug: req.params.slug });
  if (!mealType) {
    return next(new CustomError("There is no mealtype with that name.", 404));
  }
  const allmenus = await Menu.find({ mealType: mealType._id }).populate({
    path: "items",
    select: "item_name",
  });

  const groupedMenus = allmenus.reduce((acc, menu) => {
    const cat = menu.category || "Uncategorized";

    if (!acc[cat]) {
      acc[cat] = [];
    }

    acc[cat].push(menu);

    return acc;
  }, {});

  const menus = Object.entries(groupedMenus)
    .map(([category, items]) => ({
      category,
      items: items.sort((a, b) => b.price - a.price),
    }))
    .sort((a, b) => a.category.localeCompare(b.category));
  res.status(200).render("mealTypes", {
    title: mealType.name,
    mealType,
    menus,
  });
});
const getLoginForm = catchAsync(async (req, res, next) => {
  res.status(200).render("login", {
    title: "log into your account",
  });
});

const getAccount = (req, res) => {
  res.status(200).render("account", {
    title: "Your account",
  });
};
const getsignupForm = catchAsync(async (req, res, next) => {
  res.status(200).render("signup", {
    title: "log into your account",
  });
});
module.exports = {
  getOverview,
  getAllMenu,
  getMenuByMealType,
  getLoginForm,
  getAccount,
  getsignupForm,
};
