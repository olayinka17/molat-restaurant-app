const path = require("path");
const express = require("express");
require("dotenv").config();
const bodyParser = require("body-parser");
const qs = require("qs");
process.on("uncaughtException", (err) => {
  console.log(err.name, err.message);
  console.log("UNCAUGHT EXCEPTION. Shutting down...");
  process.exit(1);
});

const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const domPurifyMiddleware = require("./utils/sanitize");
const hpp = require("hpp");
const cookieParser = require("cookie-parser");

const { connectToMongoDB } = require("./db");
const MenuRouter = require("./routes/menu");
const CustomError = require("./utils/customError");
const globalErrorHandler = require("./controller/errorController");
const Router = require("./routes/user");
const reviewRouter = require("./routes/review");
const RestaurantRouter = require("./routes/restaurant");
const MealRouter = require("./routes/mealtype");
const viewRouter = require("./routes/view");

const PORT = process.env.PORT;

const app = express();

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));
console.log(app.get("env"));

connectToMongoDB();

// Global middleware

app.set("query parser", (str) => qs.parse(str));

app.use(express.static(path.join(__dirname, "public")));
// Set Security HTTP headers
app.use(helmet());
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "https://cdn.jsdelivr.net",
        "https://maps.googleapis.com",
        // "https://api.mapbox.com",
      ],
      // workerSrc: ["'self'", "blob:"],
      connectSrc: [
        "'self'",
        // "https://api.mapbox.com",
        // "https://events.mapbox.com",
        "ws://127.0.0.1:*",
        "https://maps.googleapis.com",
        "ws://127.0.0.1:50077",
      ],
      imgSrc: [
        "'self'",
        "data:",
        "https://maps.gstatic.com",
        "https://maps.googleapis.com",
      ],
    },
  })
);
// app.use((req, res, next) => {
//   res.setHeader(
//     "Content-Security-Policy",
//     "script-src 'self' https://cdn.jsdelivr.net",
//     "script-src 'self' https://api.mapbox.com3"
//   );
//   next();
// });

// Limit requests from same api
const limiter = rateLimit({
  max: 200,
  windowMs: 60 * 60 * 1000,
  message: "Too many requests from this IP, please try again in an hour",
});
app.use("/", limiter);

// Body parser, reading data from body into req.body

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "kb" }));
app.use(cookieParser());
// app.use((req, res, next) => {
//   console.log("Cookies:", req.cookies);
//   next();
// });
// Data sanitization against NOSQL query injection
// app.use(mongoSanitize());

app.use((req, res, next) => {
  mongoSanitize.sanitize(req.body);
  mongoSanitize.sanitize(req.query);
  mongoSanitize.sanitize(req.params);
  next();
});

// Data sanitization against XSS

app.use(domPurifyMiddleware);

// prevent parameter solution
// app.use(hpp({ whitelist: ["sort"] }));
// app.use(hpp({ whitelist: ["sort", "fields", "page", "limit"] }));

app.use(hpp({ whitelist: ["sort"] }));

//Routes

app.use("/", viewRouter);
app.use("/v1/menus", MenuRouter);
app.use("/v1/users", Router);
app.use("/v1/reviews", reviewRouter);
app.use("/v1/restaurant", RestaurantRouter);
app.use("/v1/mealtype", MealRouter);

app.get("/v1", (req, res) => {
  res.send("welcome to the home API");
});

// routes error handler
app.use((req, res, next) => {
  next(new CustomError(`can't find ${req.originalUrl} on this server`, 404));
});

// global error handler
app.use(globalErrorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server is running at http://127.0.0.1:${PORT}`);
});

process.on("unhandledRejection", (err) => {
  console.log(err.name, err.message);
  console.log("UNHANDLED REJECTION. Shutting down...");
  server.close(() => {
    process.exit(1);
  });
});
