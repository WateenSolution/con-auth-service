const { v4: uuidv4 } = require("uuid");
const httpStatus = require("http-status");

const logQueries = require("../queries/log.queries");
const authQueries = require("../queries/auth.queries");
const deviceQueries = require("../queries/device.queries");

const {
  returnSuccess,
  returnError,
  sanitizeUser,
  messageCodes
} = require("wdp2-common-libraries");
const {
  getLogsWithUserData,
  getContractById,
  getCompanyContractById,
} = require("../utils/helper/apiCall");
const { logTemplate } = require("../utils/template/logTemplate");

const addLogs = async (req) => {
  try {
    const {
      name,
      userId,
      moduleType,
      moduleId,
      deviceId,
      eventType,
      category,
      severity,
      description,
      status,
      oldValue,
      newValue,
      action,
      isEnterprise,
      companyId,
    } = req.body;
    const user = isEnterprise
      ? await authQueries.findCompanyUserById(userId)
      : await authQueries.findUserById(userId);

    if (!user) {
      return returnError(httpStatus.status.FORBIDDEN, "User not found",messageCodes.USER_NOT_FOUND);
    }

    const get_device = await deviceQueries.getLoginHistoryByUserId(userId);
    if (!get_device) {
      return returnError(httpStatus.status.BAD_REQUEST, "Device not found",messageCodes.DEVICE_NOT_FOUND);
    }

    const payload = {
      // REQUIRED FIELDS
      name,
      userId: BigInt(userId),
      moduleType,
      severity,
      action,
      deviceId: get_device?.id,
      // OPTIONAL FIELDS
      ...(companyId && { companyId: BigInt(companyId) }),
      ...(moduleId && { moduleId: BigInt(moduleId) }),
      ...(eventType && { eventType }),
      ...(category && { category }),
      ...(description && { description }),
      ...(status && { status }),
      ...(oldValue && { oldValue }),
      ...(newValue && { newValue }),
      isEnterprise: isEnterprise || false,
    };

    const log = await logQueries.addLogs(payload);
    const sanitizeData = sanitizeUser(log);
    return returnSuccess(httpStatus.OK, "Log added successfully", sanitizeData,messageCodes.LOG_ADDED_SUCCESS);
  } catch (error) {
    console.error("log-service > addLogs error", error);
    return returnError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const getLogs = async (req) => {
  try {
    const {
      userId,
      moduleType,
      moduleId,
      companyId,
      limit,
      page,
      status,
      category,
      searchText,
    } = req.query;

    isEnterprise = !!req.query.companyId;

    const data = await logQueries.getLogs({
      userId,
      moduleType,
      moduleId,
      isEnterprise,
      companyId,
      limit,
      page,
      status,
      category,
      searchText,
    });

    const logs_data = await getLogsWithUserData(data?.logs, isEnterprise);
    const logs = {
      logs: logs_data,
      pagination: data?.pagination,
    };
    const sanitizeData = sanitizeUser(logs);

    return returnSuccess(
      httpStatus.OK,
      "Logs fetched successfully",
      sanitizeData,
      messageCodes.LOGS_FETCHED
    );
  } catch (err) {
    console.error("log-service > getLogs error", err);
    return returnError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const getLogById = async (req) => {
  try {
    const { id, userId } = req.query;

    const log = await logQueries.getLogById({
      id,
      userId,
    });

    const sanitizeData = sanitizeUser(log);
    return returnSuccess(
      httpStatus.OK,
      "Log fetched successfully",
      sanitizeData,
      messageCodes.LOG_FETCHED
    );
  } catch (err) {
    console.error("log-service > getLogById error", err);
    return returnError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

const downloadLogs = async (req) => {
  try {
    const token = req.headers["authorization"]?.split(" ")[1];
    const { moduleId, moduleType, isEnterprise, userId, companyId } = req.query;
    let data = {};
    const logs = await logQueries.getAllLogs({
      userId,
      moduleType,
      moduleId,
      isEnterprise,
      companyId,
    });

    if (moduleType === "contract") {
      data =
        isEnterprise == "true"
          ? await getCompanyContractById(moduleId, companyId, token)
          : await getContractById(moduleId, token);
      if (data.code != 200) {
        return returnError(
          httpStatus.status.BAD_REQUEST,
          data?.message || "Unable to fetch contract data",
          messageCodes.UNABLE_FETCH_CONTRACT_DATA
        );
      }
    }

    const logs_data = await getLogsWithUserData(logs,token, isEnterprise);

    const body = {
      title: data?.contract?.title,
      id: data?.contract?.id,
      categoryName: data?.contract?.category?.name,
      status: data?.contract?.status,
      effectiveDate: data?.contract?.effectiveDate,
      expiryDate: data?.contract?.expiryDate,
      city: data?.contract?.city,
      country: data?.contract?.country,
      qrCode: data?.contract?.qrCodeDataUrl,
      logs: logs_data,
    };

    // 2️⃣ Generate HTML
    const res = {
      html: logTemplate(body),
      content_type: "application/pdf",
    };
    const sanitizeData = sanitizeUser(res);
    return returnSuccess(
      httpStatus.OK,
      "Log fetched successfully",
      sanitizeData,
      messageCodes.LOG_FETCHED
    );
  } catch (err) {
    console.error("log-service > getLogById error", err);
    return returnError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Internal Server Error",
      messageCodes.SERVER_ERROR
    );
  }
};

module.exports = {
  addLogs,
  getLogs,
  getLogById,
  downloadLogs,
};
