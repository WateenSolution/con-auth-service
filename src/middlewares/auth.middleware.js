const HttpStatus = require("http-status");
const { config, logger } = require("../config");
const jwt = require("jsonwebtoken");
const { findUserById } = require("../services/AuthService/AuthQueries");

const auth = async (req, res, next) => {
  try {
    let token = {};
    if (
      req?.headers?.authorization &&
      req?.headers?.authorization.substring(0, 6) === "Bearer"
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else {
      token = req.headers.authorization;
    }

    if (token) {
      const decoded = jwt.verify(token, config.jwt.secret);

      const user = await findUserById(decoded?.user?.id);

      if (!user) {
        return res
          .status(HttpStatus.status.UNAUTHORIZED)
          .json({ message: "Unauthorized" });
      } else {
        if (user.token !== token) {
          return res.status(HttpStatus.status.UNAUTHORIZED).json({
            message: "Unauthorized",
          });
        }

        req.user = user;
        next();
      }
    } else {
      res
        .status(HttpStatus.status.UNAUTHORIZED)
        .json({ message: "Unauthorized!" });
    }
  } catch (error) {
    logger.error(error);
    res
      .status(HttpStatus.status.UNAUTHORIZED)
      .json({ message: "Unauthorized" });
  }
};

module.exports = auth;
