const CustomError = require("../utils/customError");
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}.`;
  return new CustomError(message, 400);
};

const handleDuplicateFieldsDB = (err) => {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Duplicate field value : ${value}. please use another value!`;
  return new CustomError(message, 400);
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data. ${errors.join(". ")}`;
  return new CustomError(message, 400);
};

const handleJWTError = () =>
  new CustomError("Invalid token. Please login again.", 401);

const handleJWTexpiredError = () =>
  new CustomError("your token has expired. please login again.", 401);

const sendErrorDev = (err, req, res) => {
  // API
  if (req.originalUrl.startsWith("/v1")) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      err: err,
      stack: err.stack,
    });
  }
  // rendered website
  // console.log("ERROR", err);
  return res.status(err.statusCode).render("error", {
    title: "something went wrong",
    msg: err.message,
  });
};

const sendErrorProd = (err, req, res) => {
  if (req.originalUrl.startsWith("/v1")) {
    // API
    // Operational, trusted error: send message to client
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
      });
    }
    // Programming or other unknown error: don't leak error details
    // log error
    console.error("ERROR", err);

    // sending generic message
    return res.status(500).json({
      status: "error",
      message: "something went wrong",
    });
  }
  // rendered website
  if (err.isOperational) {
    return res.status(err.statusCode).render("error", {
      title: "something went wrong",
      msg: err.message,
    });
  }
  // Programming or other unknown error: don't leak error details
  // log error
  console.error("ERROR", err);

  // sending generic message
  return res.status(err.statusCode).render("error", {
    title: "something went wrong",
    msg: "Please try again later",
  });
};

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";
  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, req, res);
  } else if (process.env.NODE_ENV === "production") {
    // let error = { ...err };
    let error = Object.create(err);
    if (error.name === "CastError") error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === "ValidationError")
      error = handleValidationErrorDB(error);
    if (error.name === "JsonWebTokenError") error = handleJWTError();
    if (error.name === "TokenExpiredError") error = handleJWTexpiredError();
    sendErrorProd(error, req, res);
  }
};
