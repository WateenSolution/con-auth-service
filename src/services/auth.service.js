const bcrypt = require("bcryptjs");
const authQueries = require("../queries/auth.queries.js");
const DeviceService = require("../services/device.service.js");
const verifyRecaptcha = require("./recaptcha");

const httpStatus = require("http-status");
const {
  returnSuccess,
  returnError,
  sanitizeUser,
  sendEmail,
  messageCodes,
} = require("wdp2-common-libraries");
const { getUaePassEndpoint } = require("../utils/helper/helper.js");
const fs = require("fs");
const FormData = require("form-data");

const AuthService = {
  login: async (req) => {
    try {
      const { recaptchaToken } = req.body;

      if (process.env.ENV === 'production') {
        const captchaResult = await verifyRecaptcha(
          recaptchaToken,
          req.ip
        );

        if (!captchaResult.success) {
          return {
            statusCode: httpStatus.status.BAD_REQUEST,
            response: {
              message: "Unable to verify your identity!",
            },
          };
        }
      }

      const isEnterprise = req.body?.isEnterprise || false;
      let user_data;

      if (!isEnterprise) {
        user_data = await authQueries.findUser(req.body);
      } else {
        user_data = await authQueries.findCompanyUser(req.body);
      }

      if (user_data?.statusCode != 200) {
        return user_data;
      }

      const user = user_data?.response?.data;

      if (
        !user?.data?.isActive &&
        user?.data?.status?.toLowerCase() == "inactive"
      ) {
        return returnError(
          httpStatus.status.UNPROCESSABLE_ENTITY,
          "User is inactive!",
          messageCodes.ACCESS_DENIED,
        );
      }

      if (req.body.password) {
        if (user?.data.password == null) {
          return returnError(
            httpStatus.status.BAD_REQUEST,
            "Invalid User",
            messageCodes.INV_USER,
          );
        }

        const checkPassword = await bcrypt.compare(
          req.body.password,
          user?.data?.password,
        );

        if (!checkPassword) {
          return returnError(
            httpStatus.status.BAD_REQUEST,
            "Incorrect Password",
            messageCodes.INC_PASS,
          );
        }
      }

      delete user?.data?.password;

      //************Login History**************** */
      const userAgentString = req.headers["user-agent"] || "Unknown Device";
      const ip =
        req.headers["x-forwarded-for"]?.split(",")[0] ||
        req.ip ||
        req.connection.remoteAddress;

      const data = {
        userId: user?.data?.id,
        companyId: user?.data?.companyId || null,
        userAgent: userAgentString,
        ip,
        isActive: true,
      };

      const loginHistory = await DeviceService.addLoginHistory({ body: data });
      user_data.response.data.data.loginHistoryId =
        loginHistory?.response?.data?.id;

      //************Login History**************** */

      user_data.response.data.data.isEnterprise =
        req.body?.isEnterprise || false;

      const sanitizedData = sanitizeUser(user_data);
      return sanitizedData;
    } catch (error) {
      console.error("Login error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  sociallogin: async (req, res) => {
    try {
      const { type, token, isEnterprise = false, companyId, userId } = req.body;

      const userAgentString = req.headers["user-agent"] || "Unknown Device";
      const ip =
        req.headers["x-forwarded-for"]?.split(",")[0] ||
        req.ip ||
        req.connection.remoteAddress;

      if (type == "uaepass") {
        // Get user data from UAE Pass
        const uaepass_response = await authQueries.getUAEPassData(
          token,
          process.env.NODE_ENV == "production"
            ? process.env.PROD_USER_CALLBACK_URL
            : process.env.LOCAL_USER_CALLBACK_URL,
        );

        if (uaepass_response?.statusCode != 200) {
          return uaepass_response;
        }

        const userEmail = uaepass_response?.response?.data?.email || "";
        if (isEnterprise && userId) {
          const getDBUser = await authQueries.findCompanyUserById(userId);
          const isValidEmail = getDBUser.data?.email === userEmail;
          if (!isValidEmail) {
            return returnError(
              httpStatus.status.BAD_REQUEST,
              "Invalid User! Please use correct email to register in this company",
              messageCodes.USE_CORR_EMAIL_TO_REG,
            );
          }
        }
        // Find user by email
        let findUser;
        if (!isEnterprise) {
          findUser = await authQueries.findUser({
            type: "email",
            email: userEmail,
            isEnterprise: false,
          });
        } else {
          findUser = await authQueries.findCompanyUser({
            type: "email",
            email: userEmail,
            isEnterprise: true,
            companyId: companyId,
          });

          if (!findUser?.response?.data?.data?.companyId && isEnterprise) {
            return returnError(
              httpStatus.status.BAD_REQUEST,
              "User not registered!",
              messageCodes.USER_NOT_REGISTERED,
            );
          }
        }

        if (
          findUser?.response?.data?.data?.passportNumber ||
          findUser?.response?.data?.data?.gccidNumber
        ) {
          return returnError(
            httpStatus.status.BAD_REQUEST,
            "User already registered with same email address.",
            messageCodes.USER_EXIST_WITH_SAME_EMAIL,
          );
        }

        const userInfo = uaepass_response?.response?.data;
        let user_data = {
          uaePassNumber: userInfo.idn,
          username: userInfo.fullnameEN,
          firstName: userInfo.firstnameEN,
          lastName: userInfo.lastnameEN,
          email: userInfo.email,
          phoneNumber: userInfo.mobile,
          type: userInfo.userType,
          nationality: userInfo.nationalityEN,
          gender: userInfo.gender,
          applicationStatus: "pending",
          companyEnabled: isEnterprise || false,
          formStep: "step1",
          status: "pending",
          roleId: isEnterprise ? findUser?.response?.data?.data?.roleId : 1,
        };

        if (
          !findUser?.response?.data?.data.isActive &&
          findUser?.response?.data?.data?.status?.toLowerCase() == "inactive"
        ) {
          return returnError(
            httpStatus.status.UNPROCESSABLE_ENTITY,
            "User is inactive!",
            messageCodes.USER_UNAUTH,
          );
        }
        if (findUser?.statusCode == 400) {
          let userResponse;
          if (!isEnterprise) {
            userResponse = await authQueries.addUser(user_data);
          } else {
            user_data.companyId = companyId;
            userResponse = await authQueries.addCompanyUser(user_data);
          }

          if (userResponse?.statusCode !== 200) {
            return userResponse;
          }

          //************Login History**************** */
          const data = {
            userId: userId || userResponse?.response?.data?.data?.id,
            companyId: companyId || null,
            userAgent: userAgentString,
            ip,
            isActive: true,
          };

          const loginHistory = await DeviceService.addLoginHistory({
            body: data,
          });

          userResponse.response.data.data.loginHistoryId =
            loginHistory?.response?.data?.id;

          //************Login History**************** */

          userResponse.response.data.data.isEnterprise = isEnterprise || false;

          delete userResponse?.response?.data?.data?.password;
          const sanitizedData = sanitizeUser(userResponse);

          return sanitizedData;
        } else {
          if (findUser.statusCode == 200) {
            //************Login History**************** */

            const data = {
              userId: userId || findUser?.response?.data?.data?.id,
              companyId: companyId || null,
              userAgent: userAgentString,
              ip,
              isActive: true,
            };

            const loginHistory = await DeviceService.addLoginHistory({
              body: data,
            });

            findUser.response.data.data.loginHistoryId =
              loginHistory?.response?.data?.id;

            //************Login History**************** */

            // Find Company User and send data to update in controller
            findUser.response.data.data.isEnterprise = isEnterprise || false;
            delete findUser?.response?.data?.data?.password;
            if (userId && isEnterprise === true) {
              const updated_data = {
                ...findUser.response?.data?.data,
                uaePassNumber: user_data?.uaePassNumber,
                username: user_data?.username,
                firstName: user_data?.firstName,
                lastName: user_data?.lastName,
                email: user_data?.email,
                phoneNumber: user_data?.phoneNumber,
                password: user_data?.password,
                address: user_data?.address,
                nationality: user_data?.nationality,
                gender: user_data.gender,
                status: findUser.response?.data?.data?.status || "pending",
              };
              delete updated_data.imageUrl;
              delete updated_data.dateOfBirth;
              delete updated_data.type;
              delete updated_data.password;

              findUser.response.data.data = updated_data;

              return findUser;
            }
            const sanitizedData = sanitizeUser(findUser);
            return sanitizedData;
          }
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        messageCodes.SERVER_ERROR,
      );
    }
  },

  getUAEPassData: async (req, res) => {
    try {
      const { token, type } = req.body;
      if (!token) {
        return returnError(
          httpStatus.status.BAD_REQUEST,
          "Token is required",
          messageCodes.TOKEN_IS_REQ,
        );
      }
      // Get user data from UAE Pass
      const uaepass_response = await authQueries.getUAEPassData(
        token,
        process.env.ENV == "production"
          ? process.env.PROD_COMPANY_CALLBACK_URL
          : process.env.LOCAL_COMPANY_CALLBACK_URL,
      );

      if (uaepass_response?.statusCode != 200) {
        return uaepass_response;
      }

      return returnSuccess(
        httpStatus.OK,
        "UAE Pass Sync Successfully!",
        uaepass_response?.response?.data,
        messageCodes.UAE_PASS_SYNC_SUCCESS,
      );
    } catch (error) {
      console.error("Sync UAE Pass error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        messageCodes.SERVER_ERROR,
      );
    }
  },

  syncUAEPass: async (req, res) => {
    try {
      const { token, type, companyId } = req.body;
      if (!token) {
        return returnError(
          httpStatus.status.BAD_REQUEST,
          "Token is required",
          messageCodes.TOKEN_IS_REQ,
        );
      }

      // Get user data from UAE Pass
      const uaepass_response = await authQueries.getUAEPassData(
        token,
        getUaePassEndpoint(type),
      );
      if (uaepass_response?.statusCode != 200) {
        return uaepass_response;
      }

      const userEmail = uaepass_response?.response?.data?.email || "";

      if (type === "company_signup") {
        const findUser = await authQueries.findCompanyUser({
          type: "email",
          email: userEmail,
          isEnterprise: true,
          companyId: companyId,
        });

        if (findUser.response?.data?.data?.email) {
          return returnError(
            httpStatus.status.BAD_REQUEST,
            "User already registered with same email address.",
            messageCodes.USER_EXIST_WITH_SAME_EMAIL,
          );
        }
      }

      return returnSuccess(
        httpStatus.OK,
        "UAE Pass Sync Successfully!",
        uaepass_response?.response?.data,
        messageCodes.UAE_PASS_SYNC_SUCCESS,
      );
    } catch (error) {
      console.error("Sync UAE Pass error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        messageCodes.SERVER_ERROR,
      );
    }
  },

  createUpdateAccount: async (req) => {
    try {
      const body = req.body;
      let userResponse;
      if (body?.isEnterprise || body?.companyId) {
        userResponse = await authQueries.addCompanyUser(body);
      } else {
        userResponse = await authQueries.addUser(body);
      }
      delete userResponse?.response?.data?.data?.password;
      return userResponse;
    } catch (error) {
      console.error("Create or Update Account error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  signup: async (req) => {
    try {
      const { recaptchaToken } = req.body;

      if (process.env.ENV === 'production') {
        const captchaResult = await verifyRecaptcha(
          recaptchaToken,
          req.ip
        );

        if (!captchaResult.success) {
          return {
            statusCode: httpStatus.status.BAD_REQUEST,
            response: {
              message: "Unable to verify your identity!",
            },
          };
        }
      }
      const body = req.body;
      const isEnterprise = body?.isEnterprise || false;
      const userAgentString = req.headers["user-agent"] || "Unknown Device";
      const ip =
        req.headers["x-forwarded-for"]?.split(",")[0] ||
        req.ip ||
        req.connection.remoteAddress;

      let userResponse;
      if (isEnterprise) {
        userResponse = await authQueries.signupCompanyUser(body);
      } else {
        userResponse = await authQueries.signupUser(body);
      }

      if (userResponse?.statusCode != 200) {
        return userResponse;
      }

      //************Login History**************** */

      const data = {
        userId: userResponse?.response?.data?.data?.id,
        companyId: userResponse?.response?.data?.data?.companyId || null,
        userAgent: userAgentString,
        ip,
        isActive: true,
      };
      const loginHistory = await DeviceService.addLoginHistory({
        body: data,
      });

      userResponse.response.data.data.loginHistoryId =
        loginHistory?.response?.data?.id;

      //************Login History**************** */

      userResponse.response.data.data.isEnterprise = isEnterprise;

      delete userResponse?.response?.data?.data?.password;
      const sanitizedData = sanitizeUser(userResponse);
      return sanitizedData;
    } catch (error) {
      console.error("Signup error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },
  forgetPassword: async (req) => {
    try {
      const { email, phone, isEnterprise } = req.body;

      // Decide search type dynamically
      const searchType = email ? "email" : "phone";
      const searchValue = email || phone;
      const category = isEnterprise ? "companyUser" : "user";
      let user_data;
      if (category === "companyUser") {
        user_data = await authQueries.findCompanyUser({
          type: searchType,
          [searchType]: searchValue,
        });
      } else {
        user_data = await authQueries.findUser({
          type: searchType,
          [searchType]: searchValue,
        });
      }

      if (user_data?.statusCode !== httpStatus.status.OK) {
        return returnError(
          httpStatus.status.NOT_FOUND,
          `User with this ${searchType} does not exist`,
          messageCodes.USER_WITH_SEARCHTYPE_NOT_EXIST,
        );
      }

      return returnSuccess(
        httpStatus.status.OK,
        `${searchType.charAt(0).toUpperCase() + searchType.slice(1)
        } validated successfully`,
        { [searchType]: searchValue },
        messageCodes.USER_WITH_SEARCHTYPE_EXIST,
      );
    } catch (error) {
      console.error("Forget Password Service Error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  setPassword: async (req) => {
    try {
      let message = "Password set successfully";
      const { email, phone, password, isEnterprise } = req.body;

      // Decide identifier type dynamically
      const searchType = email ? "email" : "phone";
      const searchValue = email || phone;
      const category = isEnterprise ? "companyUser" : "user";
      // First, check if user exists
      let user_data;
      if (category === "companyUser") {
        const result = await authQueries.findCompanyUser({
          type: searchType,
          [searchType]: searchValue,
        });
        user_data = result;
      } else {
        user_data = await authQueries.findUser({
          type: searchType,
          [searchType]: searchValue,
        });
      }
      if (user_data?.statusCode !== httpStatus.status.OK) {
        return returnError(
          httpStatus.status.NOT_FOUND,
          `User with this ${searchType} does not exist`,
          messageCodes.USER_WITH_SEARCHTYPE_EXIST,
        );
      }

      // Hash password before updating
      let updatePassword;
      // Update password
      if (category === "companyUser") {
        updatePassword = await authQueries.updateCompanyPassword(
          searchValue,
          password,
          searchType,
        );
      } else {
        updatePassword = await authQueries.updateUserPassword(
          searchValue,
          password,
          searchType,
        );
      }

      const sanitizedUser = sanitizeUser(updatePassword);

      return returnSuccess(
        httpStatus.status.OK,
        message,
        sanitizedUser,
        messageCodes.PASS_SET_SUCCESS,
      );
    } catch (error) {
      console.error("Set Password error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Failed to set password.",
        messageCodes.PASS_SET_FAILED,
      );
    }
  },
  changePassword: async (req) => {
    try {
      const body = req.body;
      let message = "Password changed successfully";
      let isEnterprise = body?.isEnterprise || false;
      const authHeader = req.headers["authorization"];

      // Hash password before updating
      if (isEnterprise) {
        // change company or com
        updatePassword = await authQueries.changeCompanyPassword(
          { ...body },
          authHeader,
        );
      } else {
        // change user password
        updatePassword = await authQueries.changeUserPassword(
          { ...body },
          authHeader,
        );
      }

      if (updatePassword?.statusCode !== httpStatus.status.OK) {
        return returnError(
          updatePassword?.statusCode,
          updatePassword?.response?.message,
        );
      }

      return returnSuccess(
        httpStatus.status.OK,
        updatePassword?.response?.message || message,
        {},
        messageCodes.PASS_CHANGED,
      );
    } catch (error) {
      console.error("Set Password error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Failed to change password.",
        messageCodes.PASS_RESET_FAILED,
      );
    }
  },
  sendOtp: async (req, res) => {
    let response = null;

    try {
      const body = req.body;
      let message = "";
      let user = null;
      const requestBody = {
        email: body?.email,
        type: body?.type || "email",
      };

      if (!body.isEnterprise) {
        user = await authQueries.findUser(requestBody);
      } else {
        user = await authQueries.findCompanyUser(requestBody);
      }

      if (!user?.response?.statusCode || user?.response?.statusCode != 200) {
        return returnError(
          httpStatus.status.NOT_FOUND,
          "User with this email does not exist",
          messageCodes.USER_WITH_THIS_EMAIL_NOT_EXISTS,
        );
      }
      const userResponse = await authQueries.sendOtp(body);

      message = userResponse?.response?.message;

      response = returnSuccess(userResponse?.response?.code, message, {}, messageCodes.OTP_SENTED);
      return response;
    } catch (error) {
      console.error("OTP send error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  verifyOtp: async (req, res) => {
    let response = null;

    try {
      const body = req.body;
      let message = "";
      const userResponse = await authQueries.verifyOtp(body);
      const user = userResponse?.response?.data;
      message = userResponse?.response?.message;

      response = returnSuccess(
        userResponse?.response?.code,
        message,
        user,
        messageCodes.OTP_VERIFIED,
      );
      return response;
    } catch (error) {
      console.error("Verify OTP error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  uploadAttachments: async (req, res) => {
    let response = null;

    try {
      const body = req.body;
      let message = "";
      const userResponse = await authQueries.uploadAttachments(req);

      const data = userResponse?.response?.data;
      message = userResponse?.response?.message;

      response = returnSuccess(
        userResponse?.response?.code,
        message,
        data,
        messageCodes.ATTACHS_UPLD_SUCCESS,
      );
      return response;
    } catch (error) {
      console.error("Upload Attachment error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  logout: async (req, res) => {
    try {
      const user = req.user;

      const userAgentString = req.headers["user-agent"] || "Unknown Device";
      const ip =
        req.headers["x-forwarded-for"]?.split(",")[0] ||
        req.ip ||
        req.connection.remoteAddress;

      req.connection.remoteAddress;

      let message = "";

      const data = {
        userId: user?.id,
        companyId: user?.companyId || null,
        userAgent: userAgentString,
        ip,
        isActive: false,
        loggedOutAt: new Date(),
      };
      await DeviceService.addLoginHistory({ body: data });

      return returnSuccess(
        httpStatus.status.OK,
        message,
        {},
        messageCodes.LOGOUT_SUCCESS,
      );
    } catch (error) {
      console.error("Logout error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  // ************* Attachements ***********

  addAttachments: async (req, res) => {
    try {
      const body = req.body;
      const files = req.files;
      let isEnterprise = body?.isEnterprise || false;
      isEnterprise = isEnterprise === "true";
      const authHeader = req.headers["authorization"];

      const form = new FormData();

      // Append text fields
      Object.keys(body).forEach((key) => {
        form.append(key, body[key]);
      });

      // Append files (use fs stream for Node.js)
      files.forEach((file) => {
        form.append("files", fs.createReadStream(file.path), {
          filename: file.originalname,
          contentType: file.mimetype,
        });
      });

      let response = null;

      if (isEnterprise) {
        response = await authQueries.addCompanyAttachments(form, authHeader);
      } else {
        response = await authQueries.addUserAttachments(form, authHeader);
      }

      return response;
    } catch (error) {
      console.error("Add attachment error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  updateAttachments: async (req, res) => {
    try {
      const body = req.body;
      const files = req.files;
      let isEnterprise = body?.isEnterprise || false;
      const authHeader = req.headers["authorization"];

      isEnterprise = isEnterprise === "true";

      const form = new FormData();

      // Append text fields
      Object.keys(body).forEach((key) => {
        form.append(key, body[key]);
      });

      // Append files (use fs stream for Node.js)
      files.forEach((file) => {
        form.append("files", fs.createReadStream(file.path), {
          filename: file.originalname,
          contentType: file.mimetype,
        });
      });

      let response = null;

      if (isEnterprise) {
        response = await authQueries.updateCompanyAttachments(form, authHeader);
      } else {
        response = await authQueries.updateUserAttachments(form, authHeader);
      }

      return response;
    } catch (error) {
      console.error("Upload Video error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  deleteAttachments: async (req, res) => {
    try {
      let { isEnterprise } = req.body;
      isEnterprise = isEnterprise === "true";

      const id = req.params.id;

      const authHeader = req.headers["authorization"];
      let response;
      if (isEnterprise) {
        response = await authQueries.deleteCompanyAttachment(
          id,
          req.body,
          authHeader,
        );
      } else {
        response = await authQueries.deleteUserAttachment(
          id,
          req.body,
          authHeader,
        );
      }

      return response;
    } catch (error) {
      console.error("Upload Video error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  getAttachments: async (req, res) => {
    try {
      const { id, type, userId, companyId } = req.body;
      let { isEnterprise } = req.body;
      isEnterprise = isEnterprise === "true";
      const authHeader = req.headers["authorization"];

      // check at least one identifier (id, userId, companyId)
      if (!(id || userId || companyId || type)) {
        return returnError(
          httpStatus.status.BAD_REQUEST,
          "At least one of id, userId, or companyId must be provided.",
          messageCodes.ONE_ID_REQ,
        );
      }

      let response = null;

      if (isEnterprise) {
        response = await authQueries.getCompanyAttachments(
          {
            id,
            type,
            userId,
            isEnterprise,
            companyId,
          },
          authHeader,
        );
      } else {
        response = await authQueries.getUserAttachments(
          {
            id,
            type,
            userId,
            isEnterprise,
            companyId,
          },
          authHeader,
        );
      }
      return response;
    } catch (error) {
      console.error("Upload Video error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },

  uploadVideo: async (req, res) => {
    try {
      const body = req.body;
      const files = req.files;
      let isEnterprise = body?.isEnterprise || false;
      const authHeader = req.headers["authorization"];

      isEnterprise = isEnterprise === "true" || isEnterprise === true;

      const form = new FormData();

      // Append text fields
      Object.keys(body).forEach((key) => {
        form.append(key, body[key]);
      });

      // Append files (use fs stream for Node.js)
      files.forEach((file) => {
        form.append("files", fs.createReadStream(file.path), {
          filename: file.originalname,
          contentType: file.mimetype,
        });
      });

      if (isEnterprise) {
        return await authQueries.uploadCompanyVideo(form, authHeader);
      } else {
        return await authQueries.uploadUserVideo(form, authHeader);
      }
    } catch (error) {
      console.error("Upload Video error:", error);
      return returnError(
        httpStatus.status.INTERNAL_SERVER_ERROR,
        "Internal server error",
        messageCodes.SERVER_ERROR,
      );
    }
  },
};
module.exports = AuthService;
