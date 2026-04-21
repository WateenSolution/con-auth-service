const httpStatus = require("http-status");
const authValidator = require("./auth.validator");

const validate = (validator, type) => (req, res, next) => {
  const schema = getSchema(validator, type);
  if (schema) {
    // schema options
    const options = {
      abortEarly: false, // include all errors
      allowUnknown: true, // ignore unknown props
      stripUnknown: true, // remove unknown props
      errors: {
        wrap: {
          label: "",
        },
      },
    };

    // validate request body against schema
    const { error, value } = schema.validate(req.body, options);

    if (error) {
      res.status(httpStatus.status.BAD_REQUEST).json({
        message: error.message,
        errors: error.details.map((detail) => `${detail.message}`),
      });
    } else {
      // on success replace req.body with validated value and trigger next middleware function
      req.body = value; // Assign validated value to req.body
      return next();
    }
  } else {
    res
      .status(httpStatus.status.NOT_FOUND)
      .json({ message: "No Schema Exists" });
  }
};

const getSchema = (validator, type) => {
  switch (validator) {
    case "auth":
      return authValidator(type);

    default: {
      return null;
    }
  }
};

module.exports = validate;
