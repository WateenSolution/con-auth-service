const deviceQueries = require("../queries/device.queries");
const {
  returnSuccess,
  returnError,
  config,
  sanitizeUser,
  getAddressFromCoords,
  messageCodes
} = require("wdp2-common-libraries");
const httpStatus = require("http-status");
const useragent = require("useragent");
const { resolveClientIp } = require("../utils/helper/helper");

const getUserLoginHistory = async (req) => {
  let message = "Fetch record successfully.";
  try {
    const userId = req?.user?.id;
    const user = await deviceQueries.getLoginHistoryById(userId);

    // Convert BigInt to string
    const sanitizedUser = sanitizeUser(user);

    return returnSuccess(httpStatus.status.OK, message, sanitizedUser,messageCodes.FETCH_RECORD_SUCCESS);
  } catch (error) {
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      {},
      messageCodes.SERVER_ERROR
    );
  }
};

const addLoginHistory = async (req) => {
  try {
    const {
      ip,
      companyId,
      userId,
      userAgent,
      isNewDevice,
      isActive,
      loggedOutAt,
      latitude,
      longitude,
    } = req.body;
    const ip_address = resolveClientIp(ip);

    // Parse User Agent
    const agent = useragent.parse(userAgent || "");
    const address = await getAddressFromCoords(latitude, longitude);

    // Build login data
    const loginData = {
      userId,
      companyId: companyId || null,
      isEnterprise: !!companyId,
      deviceType: agent.device.family || "Unknown",
      os: agent.os.toString() || "Unknown",
      browser: agent.toAgent() || "Unknown",
      browserAgent: userAgent || "",
      ipAddress: ip_address || ip || null,
      city: address?.city || null,
      region: address?.state || null,
      country: address?.country || null,
      latitude: parseFloat(address?.latitude) || null,
      longitude: parseFloat(address?.longitude) || null,
      isActive: isActive ?? false,
      isNewDevice: isNewDevice ?? false,
      status: "SUCCESS",
      loggedInAt: new Date(),
      loggedOutAt: loggedOutAt || null,
    };

    // Save to database
    const loginHistory = await deviceQueries.addLoginHistory(loginData);
    const data = sanitizeUser(loginHistory);

    return returnSuccess(
      httpStatus.OK,
      "Device info updated successfully",
      data,
      messageCodes.DEVICE_INFO_UPDATED
    );
  } catch (error) {
    console.error("❌ Login history error:", error);
    return returnError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to create login history",
      messageCodes.LOGIN_HISTORY_CREATE_FAILED
    );
  }
};

const updateLoginHistory = async (data) => {
  try {
    const { loginHistoryId } = data;

    // Add Login History
    const logoutData = {
      id: loginHistoryId,
      isActive: false,
      loggedOutAt: new Date(),
    };

    const updateLoginHistory = await deviceQueries.updateLoginHistory(
      logoutData
    );
    const sanitizedHistory = sanitizeUser(updateLoginHistory);

    return returnSuccess(
      httpStatus.status.OK,
      "Login History updated successfully",
      sanitizedHistory,
      messageCodes.LOGIN_HISTORY_UPDATED
    );
  } catch (error) {
    console.error("update login history error:", error);
    return returnError(
      httpStatus.status.INTERNAL_SERVER_ERROR,
      "Failed to update login history",
      messageCodes.LOGIN_HISTORY_UPDATE_FAILED
    );
  }
};
module.exports = {
  addLoginHistory,
  updateLoginHistory,
  getUserLoginHistory,
};
