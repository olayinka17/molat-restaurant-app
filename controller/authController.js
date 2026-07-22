const crypto = require("crypto");
const { promisify } = require("util");
const User = require("../models/user");
const catchAsync = require("../utils/catchAsync");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const CustomError = require("../utils/customError");
const Email = require("../utils/email");

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
  };

  if (process.env.NODE_ENV === "production") cookieOptions.secure = true;
  res.cookie("jwt", token, cookieOptions);

  // remove passsword from output
  user.password = undefined;

  res.status(statusCode).json({
    status: "success",
    token,
    data: {
      user,
    },
  });
};

const signUp = catchAsync(async (req, res, next) => {
  const newUser = await User.create({
    //req.body);
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    email: req.body.email,
    password: req.body.password,
    confirmedPassword: req.body.confirmedPassword,
    passwordChangedAt: req.body.passwordChangedAt,
    role: req.body.role,
  });

  const url = `${req.protocol}://${req.get("host")}/me`;
  await new Email(newUser, url).sendWelcome();

  createSendToken(newUser, 201, res);
});

const logIn = catchAsync(async (req, res, next) => {
  const email = req.body.email;
  const password = req.body.password;

  // 1) check if email and password exist in the body
  if (!email || !password) {
    return next(new CustomError("please provide email and password", 400));
  }
  // 2) check if user exists && password is correct
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return next(new CustomError("Incorrect email or password", 401));
  }

  if (user.loginLockedUntil && user.loginLockedUntil > Date.now()) {
    return next(
      new CustomError(
        "Too many failed attemps. You are locked out for 15 minutes",
        429
      )
    );
  }
  const isMatch = await user.correctPassword(password, user.password);

  if (!isMatch) {
    user.loginAttempts += 1;

    if (user.loginAttempts >= 7) {
      user.loginLockedUntil = Date.now + 15 * 60 * 1000;
      user.loginAttempts = 0;
    }

    await user.save({ validateBeforeSave: false });

    return next(new CustomError("Incorrect email or password", 401));
  }

  user.loginAttempts = 0;
  user.loginLockedUntil = undefined;

  await user.save({ validateBeforeSave: false });
  // 3) if everything is ok, send token to client
  createSendToken(user, 200, res);
});

const logOut = (req, res) => {
  res.cookie("jwt", "loggedOut", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({
    status: "success",
  });
};

const protect = catchAsync(async (req, res, next) => {
  // 1) getting token and check it exists
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token || token === "loggedOut") {
    return next(
      new CustomError("you are not logged in! Please log in to get access", 401)
    );
  }
  // 2) verification token
  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  // 3) check if user still exists
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(
      new CustomError("The user this token belong to do no longer exist", 401)
    );
  }
  // 4) check if user change password after the token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(
      new CustomError(
        "User recently changed the password. please log in again.",
        401
      )
    );
  }

  req.user = currentUser;
  res.locals.user = currentUser;
  next();
});

// only for rendered pages, no errors
const isLoggedIn = catchAsync(async (req, res, next) => {
  if (!req.cookies.jwt || req.cookies.jwt === "loggedOut") {
    return next();
  }
  if (req.cookies.jwt) {
    // ) verify token
    const decoded = await promisify(jwt.verify)(
      req.cookies.jwt,
      process.env.JWT_SECRET
    );
    // 3) check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return next();
    }
    // 4) check if user change password after the token was issued
    if (currentUser.changedPasswordAfter(decoded.iat)) {
      return next();
    }
    //there is a logged in user
    res.locals.user = currentUser;
    return next();
  }
  next();
});

const restrictTo = (...roles) => {
  return (req, res, next) => {
    // roles is an array e.g ['admin', 'waiter']
    if (!roles.includes(req.user.role)) {
      return next(
        new CustomError("You do not have access to perform this action", 403)
      );
    }
    next();
  };
};

const forgotPassword = catchAsync(async (req, res, next) => {
  // 1) Get user based on posted email
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(
      new CustomError("There is no user with the email address", 404)
    );
  }
  // 2) Generate the random reset Token
  const resetToken = user.createPasswordResetToken();

  await user.save({ validateBeforeSave: false });
  // 3) send it to user's email

  try {
    const resetURL = `${req.protocol}://${req.get(
      "host"
    )}/v1/users/resetPassword/${resetToken}`;
    await new Email(user, resetURL).sendPasswordReset();
    res.status(200).json({
      status: "success",
      message: "Token sent to email!",
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save({ validateBeforeSave: false });

    return next(
      new CustomError(
        "There was an error sending the email. Try again later",
        500
      )
    );
  }
});

const resetPassword = catchAsync(async (req, res, next) => {
  // 1) get user based on the token
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });
  // 2) if token has not expired, and there is user, set the new password
  if (!user) {
    return next(new CustomError("Token is invalid or has expried.", 400));
  }
  user.password = req.body.password;
  user.confirmedPassword = req.body.confirmedPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  // 3) update passwordChangedAt property for the user is in the user model

  // 4) log the user in, send JWT
  createSendToken(user, 200, res);
});

const updatePassword = catchAsync(async (req, res, next) => {
  // 1) Get user from collection
  const user = await User.findById(req.user.id).select("+password");
  // 2) if POSTed cuurent password is correct
  if (!(await user.correctPassword(req.body.currentPassword, user.password))) {
    return next(new CustomError("current password is incorrect", 401));
  }
  // 3) If so, update password
  user.password = req.body.password;
  user.confirmedPassword = req.body.confirmedPassword;
  await user.save();
  // 4) Log user in, send Jwt
  createSendToken(user, 200, res);
});

module.exports = {
  signUp,
  logIn,
  protect,
  restrictTo,
  forgotPassword,
  resetPassword,
  updatePassword,
  isLoggedIn,
  logOut,
};
