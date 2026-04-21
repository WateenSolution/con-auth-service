const Joi = require("joi");
const { normalizePhoneNumber } = require("wdp2-common-libraries");

const AuthValidator = (type) => {
  switch (type) {
    case "login": {
      return Joi.object({
        isEnterprise: Joi.boolean().required(),
        type: Joi.string().required(),
        email: Joi.string().email().optional(),
        phone: Joi.string()
          .optional()
          .custom((value, helpers) => {
            if (!value) return value;

            const normalized = normalizePhoneNumber(value);

            // Optional: check minimum length for phone number
            if (normalized.length < 8) {
              return helpers.error("any.invalid", {
                message: "Invalid phone number format",
              });
            }

            return normalized;
          })
          .messages({
            "any.invalid": "Invalid phone number format",
          }),
        gccidNumber: Joi.string().optional(),
        passportNumber: Joi.string().optional(),
        password: Joi.string().optional(),
        recaptchaToken: Joi.string().allow(null, '').optional(),
      }).or("email", "phone", "passportNumber", "gccidNumber"); // At least one is required
    }
    case "social": {
      return Joi.object({
        type: Joi.string().required(),
        userId: Joi.string().optional(),
        companyId: Joi.string().optional(),
        token: Joi.string().required(),
        isEnterprise: Joi.boolean().optional(),
      });
    }

    case "create-user": {
      return Joi.object({
        type: Joi.string().valid("passport", "gccid").required(),

        password: Joi.string()
          .pattern(
            new RegExp(
              "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$"
            )
          )
          .required()
          .messages({
            "string.pattern.base":
              "Password must be at least 8 characters, include uppercase, lowercase, number, and special character",
          }),

        passportNumber: Joi.string().when("type", {
          is: "passport",
          then: Joi.required(),
          otherwise: Joi.forbidden(),
        }),

        gccidNumber: Joi.string().when("type", {
          is: "gccid",
          then: Joi.required(),
          otherwise: Joi.forbidden(),
        }),
        isEnterprise: Joi.boolean().required(),
        userId: Joi.number().optional(),
        companyId: Joi.number().optional(),
        roleId: Joi.number().optional(),
        recaptchaToken: Joi.string().allow(null, '').optional(),

      });
    }

    case "signup": {
      return Joi.object({
        // user_id: Joi.number().integer().required(),

        uaePassNumber: Joi.string().optional(),
        passportNumber: Joi.string().optional(),
        gccidNumber: Joi.string().optional(),

        username: Joi.string().optional(),
        firstName: Joi.string().optional(),
        lastName: Joi.string().optional(),
        email: Joi.string().email().optional(),
        recaptchaToken: Joi.string().allow(null, '').optional(),
        phoneNumber: Joi.string()
          .optional()
          .custom((value, helpers) => {
            if (!value) return value;

            const normalized = normalizePhoneNumber(value);

            // Optional: check minimum length for phone number
            if (normalized.length < 8) {
              return helpers.error("any.invalid", {
                message: "Invalid phone number format",
              });
            }

            return normalized;
          })
          .messages({
            "any.invalid": "Invalid phone number format",
          }),
        type: Joi.string().optional(),
        password: Joi.string().min(8).optional(),

        address: Joi.string().optional(),
        dateOfBirth: Joi.date().iso().optional(),
        nationality: Joi.string().optional(),
        gender: Joi.string().optional(),

        uaePassExpiry: Joi.date().iso().optional(),
        gccidExpiry: Joi.date().iso().optional(),
        imageUrl: Joi.string().uri().optional(),

        isActive: Joi.boolean().optional(),
        status: Joi.string().optional(),
        companyEnabled: Joi.string().optional(),
        applicationStatus: Joi.string().optional(),

        emailVerifiedAt: Joi.date().iso().optional(),
        phoneVerifiedAt: Joi.date().iso().optional(),

        formStep: Joi.string().optional(),

        companyId: Joi.number().integer().optional(),

        // You can also validate nested structures if needed
        // attachments: Joi.array().items(Joi.object({...})),
      });
      // Require at least one unique identifier
      // .or("uaePassNumber", "passportNumber", "gccidNumber")
      // .messages({
      //   "object.missing":
      //     "At least one identifier (UAE Pass, Passport, or GCC ID) is required.",
      // })
    }

    case "forgetPassword": {
      return Joi.object({
        email: Joi.string().email().optional(),
        phone: Joi.string()
          .optional()
          .custom((value, helpers) => {
            if (!value) return value;

            const normalized = normalizePhoneNumber(value);

            // Optional: check minimum length for phone number
            if (normalized.length < 8) {
              return helpers.error("any.invalid", {
                message: "Invalid phone number format",
              });
            }

            return normalized;
          })
          .messages({
            "any.invalid": "Invalid phone number format",
          }),
        isEnterprise: Joi.boolean().required(), // or optional() if it’s not mandatory
      })
        .or("email", "phone") // at least one must be provided
        .messages({
          "object.missing": "Either email or phone number is required",
        });
    }

    case "setPassword": {
      return Joi.object({
        email: Joi.string().email().optional(),
        phone: Joi.string().optional(),
        password: Joi.string().min(8).required(),
        isEnterprise: Joi.boolean().optional(),
      })
        .or("email", "phone")
        .messages({
          "object.missing": "Either email or phone number is required",
        });
    }

    case "changePassword": {
      return Joi.object({
        isEnterprise: Joi.boolean().optional(),
        old_password: Joi.string().min(8).required(),
        new_password: Joi.string()
          .min(8)
          .required()
          .disallow(Joi.ref("old_password")),
      }).messages({
        "any.invalid": "New password must be different from old password",
      });
    }

    default: {
      return null;
    }
  }
};

module.exports = AuthValidator;
