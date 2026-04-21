const httpStatus = require("http-status");
const tokenService = require("../services/token.service"); // Adjust path as needed

const TokenController = {
  getTokens: async (req, res) => {
    try {
      const obj = await tokenService.getTokens(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  getStatistics: async (req, res) => {
    try {
      const obj = await tokenService.getTokenStatistics(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  generateToken: async (req, res) => {
    try {
      const obj =
        req.body.tokenType === "access"
          ? await tokenService.issueAuthToken(req)
          : await tokenService.issueToken(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  validateToken: async (req, res) => {
    try {
      const obj = await tokenService.validateToken(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  getToken: async (req, res) => {
    try {
      const obj = await tokenService.getTokenByJTI(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send(e);
    }
  },
  updateToken: async (req, res) => {
    try {
      const obj = await tokenService.updateToken(req);
      const { message } = obj.response;
      const { data } = obj.response;

      res.status(obj.statusCode).send({ message, data });
    } catch (e) {
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send(e);
    }
  },
};

module.exports = TokenController;
