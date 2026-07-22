const crypto = require("crypto");
const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");

const Schema = mongoose.Schema;

const UserSchema = new Schema({
  firstName: {
    type: String,
    required: [true, "Please enter your Firstname"],
  },
  lastName: {
    type: String,
    required: [true, "Please enter your Lastname"],
  },
  //   userName: {
  //     type: String,
  //     required: [true, "please enter your preferred username"],
  //   },
  email: {
    type: String,
    required: [true, "please enter a valid email"],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, "please enter a valid email"],
  },
  role: {
    type: String,
    enum: ["user", "admin", "waiter"],
    default: "user",
  },
  photo: {
    type: String,
    default: "defualt.jpg",
  },
  password: {
    type: String,
    required: [true, "please enter a password."],
    minLength: [8, "Your password must not be lower than 8 characters"],
    select: false,
  },
  confirmedPassword: {
    type: String,
    required: [true, "please confirm your password"],
    validate: {
      // this only works on SAVE and CREATE
      validator: function (el) {
        return el === this.password;
      },
      message: "password are not the same",
    },
  },
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  active: {
    type: Boolean,
    default: true,
    select: false,
  },
  loginAttempts: {
    type: Number,
    default: 0,
  },
  loginLockedUntil: Date,
});

UserSchema.pre("save", async function (next) {
  // only run this function if password was actually modified
  if (!this.isModified("password")) return next();

  // hash the password with cost of 12
  this.password = await bcrypt.hash(this.password, 12);
  // delete confirmPassword field
  this.confirmedPassword = undefined;
  next();
});

UserSchema.pre("save", function (next) {
  if (!this.isModified("password") || this.isNew) return next();

  this.passwordChangedAt = Date.now() - 1000;
  next();
});

UserSchema.pre(/^find/, function (next) {
  // this points to current query
  this.find({ active: { $ne: false } });
  next();
});

UserSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword
) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

UserSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10
    );
    return JWTTimestamp < changedTimestamp;
  }

  // False means not changed
  return false;
};

UserSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.passwordResetExpires = Date.now() + 10 * 60 * 1000;

  return resetToken;
};
module.exports = mongoose.model("user", UserSchema);
