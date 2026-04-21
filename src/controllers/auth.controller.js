const httpStatus = require("http-status");
const AuthService = require("../services/auth.service");
const authQueries = require("../queries/auth.queries");
const TokenService = require("../services/token.service");

const AuthController = {
  login: async (req, res) => {
    try {
      const obj = await AuthService.login(req);
      const data = obj.response?.data?.data;
      const { message,code } = obj.response;

      let accToken = "";
      if (data) {
        let token_user = {
          id: data.id,
          name: data?.name,
          email: data?.email,
          loginHistoryId: data?.loginHistoryId,
          isEnterprise: data?.isEnterprise,
          companyId: data?.companyId,
          userType: "user",
          tokenType: "access",
          moduleType: "member",
          status: "active",
        };
        const res = await TokenService.issueAuthToken({ body: token_user });
        accToken = res?.response?.data?.token;
      }
      let response = {};
      if (obj?.statusCode == httpStatus.status.OK) {
        response = { message, data, token: accToken };
      } else {
        response = { message,code };
      }
      res.status(obj.statusCode).send(response);
    } catch (e) {
      console.log(e);

      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  createUpdateAccount: async (req, res) => {
    try {
      const obj = await AuthService.createUpdateAccount(req);
      let response = {};
      if (obj?.statusCode === httpStatus.status.OK) {
        const { message } = obj.response;
        const { data } = obj.response?.data;
        response = { message, data };
      } else {
        const message = obj?.response?.message;
        response = { message };
      }
      res.status(obj.statusCode).send(response);
    } catch (e) {
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  signUp: async (req, res) => {
    try {
      const obj = await AuthService.signup(req);
      const data = obj.response?.data?.data;
      const { message } = obj.response;

      let accToken = "";
      if (data) {
        let token_user = {
          id: data.id,
          name: data?.name,
          email: data?.email,
          loginHistoryId: data?.loginHistoryId,
          isEnterprise: data?.isEnterprise,
          companyId: data?.companyId,
          userType: "user",
          tokenType: "access",
          moduleType: "member",
          status: "active",
        };
        const res = await TokenService.issueAuthToken({ body: token_user });
        accToken = res?.response?.data?.token;
      }
      let response = {};
      if (obj?.statusCode == httpStatus.status.OK) {
        response = { message, data, token: accToken };
      } else {
        response = { message };
      }
      res.status(obj.statusCode).send(response);
    } catch (e) {
      console.log(e);

      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  socialLogin: async (req, res) => {
    try {
      const obj = await AuthService.sociallogin(req);
      
      const data = obj?.response?.data?.data;
      const message = obj?.response?.message;

      let accToken = "";
      if (data) {
        let token_user = {
          id: data.id,
          name: data?.name,
          email: data?.email,
          loginHistoryId: data?.loginHistoryId,
          isEnterprise: data?.isEnterprise,
          companyId: data?.companyId,
          userType: "user",
          tokenType: "access",
          moduleType: "member",
          status: "active",
        };
        const res = await TokenService.issueAuthToken({ body: token_user });
        accToken = res?.response?.data?.token;
      }
      let response = {};
      if (obj?.statusCode == httpStatus.status.OK) {
        // Update Company User
        if (req.body.userId && req.body.isEnterprise) {
          const updated_data = {
            ...data,
            id: req.body.userId,
            companyId: req.body.companyId,
          };

          await authQueries.updateCompanyUser(updated_data, accToken);
          response = { message, data, token: accToken };
        }

        response = { message, data, token: accToken };
      } else {
        response = { message };
      }
      res.status(obj.statusCode).send(response);
    } catch (e) {
      console.log(e);

      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  getUAEPassData: async (req, res) => {
    try {
      const obj = await AuthService.getUAEPassData(req);

      const data = obj.response?.data;
      const message = obj.response?.message;
      let response = {};
      if (obj?.statusCode == httpStatus.status.OK) {
        response = { message, data };
      } else {
        response = { message };
      }
      res.status(obj.statusCode).send(response);
    } catch (e) {
      console.error("Sync UAE Pass error:", e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  syncUAEPass: async (req, res) => {
    try {
      const obj = await AuthService.syncUAEPass(req);

      const data = obj.response?.data;
      const message = obj.response?.message;
      let response = {};
      if (obj?.statusCode == httpStatus.status.OK) {
        response = { message, data };
      } else {
        response = { message };
      }
      res.status(obj.statusCode).send(response);
    } catch (e) {
      console.error("Sync UAE Pass error:", e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },
  forgetPassword: async (req, res) => {
    try {
      const obj = await AuthService.forgetPassword(req);
      const data = obj.response;
      res.status(obj.statusCode).send(data);
    } catch (e) {
      console.error("Forget Password Error:", e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },
  setPassword: async (req, res) => {
    try {
      const obj = await AuthService.setPassword(req);

      const data = obj.response;

      res.status(obj.statusCode).send(data);
    } catch (e) {
      logger.error(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },
  changePassword: async (req, res) => {
    try {
      const obj = await AuthService.changePassword(req);

      const data = obj.response;

      res.status(obj.statusCode).send(data);
    } catch (e) {
      logger.error(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },
  sendOtp: async (req, res) => {
    try {
      const obj = await AuthService.sendOtp(req);
      const data = obj.response;
      res.status(obj.statusCode).send(data);
    } catch (e) {
      console.error("OTP send Error:", e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  verifyOtp: async (req, res) => {
    try {
      const obj = await AuthService.verifyOtp(req);
      const data = obj.response;
      res.status(obj.statusCode).send(data);
    } catch (e) {
      console.error("OTP Verification Error:", e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  logout: async (req, res) => {
    try {
      const obj = await AuthService.logout(req);
      const data = obj.response;
      res.status(obj.statusCode).send(data);
    } catch (e) {
      console.error("Logout Error:", e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  // ************* Attachments ***********

  addAttachments: async (req, res) => {
    try {
      const obj = await AuthService.addAttachments(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      logger.error(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  updateAttachments: async (req, res) => {
    try {
      const obj = await AuthService.updateAttachments(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      logger.error(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  deleteAttachments: async (req, res) => {
    try {
      const obj = await AuthService.deleteAttachments(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      logger.error(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  uploadVideo: async (req, res) => {
    try {
      const obj = await AuthService.uploadVideo(req);
      const { message } = obj?.response;
      const { data } = obj?.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      logger.error(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },
  uploadAttachments: async (req, res) => {
    try {
      const obj = await AuthService.uploadAttachments(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      logger.error(e);
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  getAttachments: async (req, res) => {
    try {
      const obj = await AuthService.getAttachments(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      logger.error(e);
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send(e);
    }
  },
};

module.exports = AuthController;
