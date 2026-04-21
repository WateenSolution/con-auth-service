const Joi = require("joi");
const { normalizePhoneNumber } = require("wdp2-common-libraries");

const LogValidator = (type) => {
  switch (type) {
    case "add-logs": {
      return Joi.object({
        name: Joi.string().required(),
        userId: Joi.number().required(),
        moduleType: Joi.string().required(),
        moduleId: Joi.number().optional(),
        deviceId: Joi.number().required(),
        eventType: Joi.string().optional(),
        category: Joi.string().optional(),
        severity: Joi.string().required(),
        description: Joi.string().optional(),
        status: Joi.string().optional(),
        oldValue: Joi.object().optional(),
        newValue: Joi.object().optional(),
        action: Joi.string().required(),
      });
    }

    default: {
      return null;
    }
  }
};

module.exports = LogValidator;
