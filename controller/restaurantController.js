const multer = require("multer");
const sharp = require("sharp");
const Restaurant = require("../models/restaurantinfo");
const catchAsync = require("../utils/catchAsync");
const CustomError = require("../utils/customError");

const multerStorage = multer.memoryStorage();

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(
      new CustomError(
        "the file you are trying to upload is not an image! Please upload only images.",
        400
      ),
      false
    );
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

const uploadRestaurantImages = upload.fields([
  { name: "imageCover", maxCount: 1 },
  { name: "images", maxCount: 2 },
]);

// upload.array('images, 2')

const resizeRestaurantImages = catchAsync(async (req, res, next) => {
  console.log(req.files);
  if (!req.files.images) {
    return next();
  }
  // if (!req.files.imageCover) {
  //   return next();
  // }

  if (req.files.imageCover) {
    // 1) cover image
    req.body.imageCover = `restuarants-${Date.now()}-cover.jpeg`;
    await sharp(req.files.imageCover[0].buffer)
      .resize(900, 500)
      .toFormat("jpeg")
      .jpeg({ quality: 90 })
      .toFile(`public/img/${req.body.imageCover}`);
  }

  // 2) images
  req.body.images = [];
  await Promise.all(
    req.files.images.map(async (file, i) => {
      const filename = `restaurants-${Date.now()}-${i + 1}.jpeg`;

      await sharp(file.buffer)
        .resize(2000, 1000)
        .toFormat("jpeg")
        .jpeg({ quality: 90 })
        .toFile(`public/img/${filename}`);

      req.body.images.push(filename);
    })
  );
  console.log(req.files);
  next();
});

const getRestaurantInfo = catchAsync(async (req, res, next) => {
  const restaurant = await Restaurant.findOne();
  res.status(200).json({
    status: "success",
    data: {
      data: restaurant,
    },
  });
});

const updateRestaurantInfo = catchAsync(async (req, res, next) => {
  console.log(req.files);
  const restaurant = await Restaurant.findOneAndUpdate({}, req.body, {
    new: true,
    runValidators: true,
  });
  if (!restaurant) {
    return next(new CustomError("Resturant not found", 404));
  }
  res.status(200).json({
    status: "success",
    data: restaurant,
  });
});

// this is useful when there is multiple restaurant

// const getResturantWithin = catchAsync(async (req, res, next) => {
//   const { distance, latlng, unit } = req.params;
//   const [lat, lng] = latlng.split(",");

//   const radius = unit === "mi" ? distance / 3963.2 : distance / 6378.1;
//   //const maxDistance = unit === "mi" ? distance * 1609.34 : distance * 1000;

//   if (!lat || !lng) {
//     next(
//       new CustomError(
//         "Please provide latitude and longitude in the format lat, lng.",
//         400
//       )
//     );
//   }
//   const restaurant = await Restaurant.find({
//     location: {
//       // $near: {
//       //   $geometry: {
//       //     type: "Point",
//       //     coordinates: [lng, lat],
//       //   },
//       //   $maxDistance: maxDistance,
//       // },
//       $geoWithin: {
//         $centerSphere: [[lng, lat], radius],
//       },
//     },
//   });
//   // if (!restaurant) {
//   //   return next(
//   //     new CustomError("no resturant with in the specified coordinates", 404)
//   //   );
//   // }
//   c  onsole.log(distance, lat, lng, unit);
//   res.status(200).json({
//     status: "Success",
//     data: {
//       data: restaurant,
//     },
//   });
// });

const getDistances = catchAsync(async (req, res, next) => {
  const { latlng, unit } = req.params;
  const [lat, lng] = latlng.split(",");

  const multiplier = unit === "mi" ? 0.000621371 : 0.001;

  if (!lat || !lng) {
    next(
      new CustomError(
        "please provide the longitude and latiude in the format lat,lng",
        400
      )
    );
  }

  const userDistance = await Restaurant.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [lng * 1, lat * 1],
        },
        distanceField: "distance",
        distanceMultiplier: multiplier,
      },
    },
    {
      $project: {
        distance: 1,
        name: 1,
      },
    },
  ]);
  if (userDistance.distance > 6) {
    return next(new CustomError("you are out of range", 403));
  }
  res.status(200).json({
    status: "success",
    data: {
      userDistance,
    },
  });
});

module.exports = {
  getRestaurantInfo,
  updateRestaurantInfo,
  // getResturantWithin,
  getDistances,
  uploadRestaurantImages,
  resizeRestaurantImages,
};
