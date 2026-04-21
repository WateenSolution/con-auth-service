const net = require("net");

const getUaePassEndpoint = (type) => {
  try {
    switch (type) {
      case "company_signup":
        return process.env.NODE_ENV == "production"
          ? process.env.PROD_COMPANY_CALLBACK_URL
          : process.env.LOCAL_COMPANY_CALLBACK_URL;
      case "settings":
        return process.env.NODE_ENV == "production"
          ? process.env.PROD_REDIRECT_SETTING_URI
          : process.env.LOCAL_REDIRECT_SETTING_URI;
      case "initiator_setting":
        return process.env.NODE_ENV == "production"
          ? process.env.PROD_REDIRECT_INITIATOR_SETTING_URI
          : process.env.LOCAL_REDIRECT_INITIATOR_SETTING_URI;
      case "company_user_settings":
        return process.env.NODE_ENV == "production"
          ? process.env.PROD_REDIRECT_INITIATOR_SETTING_URI
          : process.env.LOCAL_REDIRECT_COMPANY_USER_SETTING_URI;
      default:
        return process.env.NODE_ENV == "production"
          ? process.env.PROD_REDIRECT_SETTING_URI
          : process.env.LOCAL_REDIRECT_SETTING_URI;
    }
  } catch (error) {
    console.error("Get UAE Pass Endpoint error:", error);
    return returnError(httpStatus.status.INTERNAL_SERVER_ERROR, error);
  }
};

function resolveClientIp(ip) {
  if (!ip) return null;

  // If IPv6-mapped IPv4 → extract IPv4
  if (net.isIPv6(ip) && ip.startsWith("::ffff:")) {
    return ip.substring(7);
  }

  // Normalize IPv6 localhost
  if (ip === "::1") {
    return "127.0.0.1";
  }

  // Valid IPv4 or IPv6 — return as-is
  if (net.isIP(ip)) {
    return ip;
  }

  return null;
}
function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);

  const options = {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // <--- FIX
  };

  return date.toLocaleDateString("en-GB", options);
}



const formatTimestamp = (date) => {
  if (!date) return "-";

  const d = new Date(date);

  const datePart = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const timePart = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return `${datePart} ${timePart}`;
};

module.exports = {
  getUaePassEndpoint,
  resolveClientIp,
  formatDate,
  formatTimestamp,
};
