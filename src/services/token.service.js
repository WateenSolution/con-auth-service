const { v4: uuidv4 } = require("uuid");

const tokenQueries = require("../queries/token.queries");
const {
  generateToken,
  verifyToken,
  returnSuccess,
  returnError,
  sanitizeUser,
  generateAuthTokens,
  messageCodes
} = require("wdp2-common-libraries");

const ACCESS_SECRET = process.env.JWT_SECRET;
const INVITE_SECRET = process.env.JWT_INVITE_SECRET;
const httpStatus = require("http-status");

const getTokens = async (req) => {
  try {
    const { page, limit, searchText, status } = req.body;
    const data = { page, limit, searchText, status };
    const totalTokens = await tokenQueries.getTokens(data);
    const sanitizeData = sanitizeUser(totalTokens);
    return returnSuccess(
      httpStatus.status.OK,
      "Token stats fetched successfully",
      sanitizeData,
      messageCodes.TOKEN_STATS_FETCHED
    );
  } catch (error) {
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const getTokenStatistics = async (req) => {
  try {
    const {} = req.body;
    const totalTokens = await tokenQueries.getTokenStatistics();
    const sanitizeData = sanitizeUser(totalTokens);
    return returnSuccess(
      httpStatus.status.OK,
      "Token stats fetched successfully",
      sanitizeData,
      messageCodes.TOKEN_STATS_FETCHED
    );
  } catch (error) {
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const issueToken = async (req) => {
  try {
    const {
      userId,
      userType,
      tokenType,
      moduleType,
      companyId,
      status,
      period,
    } = req.body;

    const jti = uuidv4();
    const expiresAtMS =
      Number(process.env.INVITE_TOKEN_EXPIRY) ??
      new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const expiresAt = new Date(Date.now() + expiresAtMS);

    const inviteToken = await generateToken(
      "invite",
      {
        jti,
        ...req.body,
      },
      process.env.JWT_INVITE_SECRET,
      period || "48h"
    );

    const token = inviteToken;

    const data = {
      userType,
      tokenType,
      moduleType,
      companyId,
      status,
      expiresAt,
      jti,
      token,
      userId,
    };

    // add in db
    await tokenQueries.createToken(data);

    return returnSuccess(httpStatus.status.OK, "Token generated successfully", {
      token: token,
    },messageCodes.TOKEN_GEN_SUCCESS);
  } catch (error) {
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const validateToken = async (req) => {
  try {
    const { type, token } = req.body;
    const secret =
      type === "access"
        ? ACCESS_SECRET
        : type === "invite"
        ? INVITE_SECRET
        : ACCESS_SECRET;

    const decoded = verifyToken(token, null, secret);

    const dbToken = await tokenQueries.getTokenByJTI(decoded?.user?.jti);
    if (
      !dbToken ||
      dbToken.status !== "active" ||
      dbToken.expiresAt < new Date()
    ) {
      return returnError(
        httpStatus.status.BAD_REQUEST,
        "Invalid or expired token",
        messageCodes.INV_EXP_TOKEN
      );
    }
    return returnSuccess(
      httpStatus.status.OK,
      "Token verified successfully",
      decoded,
      messageCodes.TOKEN_VERIFIED
    );
  } catch (err) {
    console.log("token-service > validate token error", err);
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const getTokenByJTI = async (req) => {
  try {
    const { jti } = req.query;
    const token = await tokenQueries.getTokenByJTI(jti);

    if (!token) {
      return returnError(httpStatus.status.BAD_REQUEST, "Token not found",messageCodes.TOKEN_NOT_FOUND);
    }
    const sanitizeData = sanitizeUser(token);

    return returnSuccess(
      httpStatus.status.OK,
      "Token get successfully",
      sanitizeData,
      messageCodes.TOKEN_FETCHED
    );
  } catch (err) {
    console.log("token-service > getToken error", err);
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const updateToken = async (req) => {
  try {
    const { jti, status, usedAt } = req.body;
    if (!jti) {
      return returnError(httpStatus.status.BAD_REQUEST, "jti is required",messageCodes.JTI_IS_REQ);
    }
    const findToken = await tokenQueries.getActiveTokenByJTI(jti);
    if (!findToken) {
      return returnError(httpStatus.status.BAD_REQUEST, "Token not found",messageCodes.TOKEN_NOT_FOUND);
    }

    const updateData = {};
    if (status !== undefined) updateData.status = status;
    if (usedAt !== undefined) updateData.usedAt = usedAt;

    const updatedToken = await tokenQueries.updateToken(jti, updateData);

    if (!updatedToken) {
      return returnError(
        httpStatus.status.BAD_REQUEST,
        "Token not found or not updated",
        messageCodes.TOKEN_NOT_FOUND_OR_UPDATED
      );
    }

    return returnSuccess(
      httpStatus.status.OK,
      "Token updated successfully",
      sanitizeUser(updatedToken),
      messageCodes.TOKEN_UPDATED
    );
  } catch (err) {
    console.log("token-service > updateToken error", err);
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const issueAuthToken = async (req) => {
  try {
    const {
      id: userId,
      userType,
      tokenType,
      moduleType,
      companyId,
      status,
    } = req.body;

    const isEnterprise = !!companyId;
    const jti = uuidv4();
    const expiresAtMS =
      Number(process.env.INVITE_TOKEN_EXPIRY) ??
      new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const expiresAt = new Date(Date.now() + expiresAtMS);

    const token_data = {
      ...req.body,
      jti: jti,
      expiresAt: expiresAt,
    };

    const { token } = await generateAuthTokens(token_data);

    const data = {
      userType,
      tokenType,
      moduleType,
      companyId,
      status,
      expiresAt,
      jti,
      token,
      userId,
    };

    // add in db
    isEnterprise
      ? await tokenQueries.createCompanyAuthToken(data)
      : await tokenQueries.createAuthToken(data);

    return returnSuccess(httpStatus.status.OK, "Token generated successfully", {
      token: token,
    },messageCodes.TOKEN_GEN_SUCCESS);
  } catch (error) {
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

module.exports = {
  issueToken,
  validateToken,
  getTokenByJTI,
  updateToken,
  issueAuthToken,
  getTokenStatistics,
  // Tokens
  getTokens,
};
