const { JSDOM } = require("jsdom");
const createDOMPurify = require("dompurify");
const signUp = require("../controller/authController");
const window = new JSDOM("").window;
const DOMPurify = createDOMPurify(window);

const sanitizeInput = (obj) => {
  for (const key in obj) {
    if (typeof obj[key] === "string") {
      obj[key] = DOMPurify.sanitize(obj[key]);
    } else if (typeof obj[key] === "object" && obj[key] !== null) {
      sanitizeInput(obj[key]); // recurse for nested objects
    }
  }
};

const domPurifyMiddleware = (req, res, next) => {
  if (req.body) sanitizeInput(req.body);
  if (req.query) sanitizeInput(req.query);
  if (req.params) sanitizeInput(req.params);
  next();
};

module.exports = domPurifyMiddleware;
