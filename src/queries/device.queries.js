const prisma = require("../prisma/client");

const addLoginHistory = async (data) => {
  try {
    // STEP 1: Upsert current device record first
    const currentDevice = await prisma.deviceHistory.upsert({
      where: {
        userId_ipAddress_browserAgent_isEnterprise: {
          userId: data.userId,
          ipAddress: data.ipAddress,
          browserAgent: data.browserAgent,
          isEnterprise: data.isEnterprise,
        },
      },
      update: {
        deviceType: data.deviceType || undefined,
        os: data.os || undefined,
        browser: data.browser || undefined,
        city: data.city || undefined,
        region: data.region || undefined,
        country: data.country || undefined,
        latitude: data.latitude || undefined,
        longitude: data.longitude || undefined,
        isActive: true,
        isNewDevice: false,
        status: data.status || "SUCCESS",
        loggedInAt: new Date(),
      },
      create: {
        userId: data.userId,
        companyId: data.companyId || null,
        deviceType: data.deviceType,
        os: data.os,
        browser: data.browser,
        browserAgent: data.browserAgent,
        ipAddress: data.ipAddress,
        city: data.city,
        region: data.region,
        country: data.country,
        latitude: data.latitude,
        longitude: data.longitude,
        isActive: true,
        isNewDevice: true,
        status: data.status || "SUCCESS",
        loggedInAt: new Date(),
        isEnterprise: data.isEnterprise,
      },
    });

    // STEP 2: Deactivate all other devices for the same user
    await prisma.deviceHistory.updateMany({
      where: {
        userId: data.userId,
        isEnterprise: data.isEnterprise,
        NOT: {
          id: currentDevice.id, // keep the current device active
        },
      },
      data: { isActive: false },
    });

    return currentDevice;
  } catch (error) {
    console.error("❌ Upsert device history error:", error.message);
    throw error;
  }
};

const findLoginHistoryByUser = async (data) => {
  return await prisma.deviceHistory.findFirst({
    where: {
      userId: data.userId,
      device: data.device,
    },
    orderBy: {
      loggedInAt: "desc",
    },
  });
};

const findLoginHistoryByCompUser = async (data) => {
  return await prisma.userLoginHistory.findFirst({
    where: {
      companyUserId: data.companyUserId,
      device: data.device,
    },
    orderBy: {
      loggedInAt: "desc",
    },
  });
};

const getLoginHistoryById = async (id) => {
  try {
    return await prisma.deviceHistory.findMany({
      where: { userId: id },
      orderBy: {
        loggedInAt: "desc",
      },
      take: 3, // ⬅️ Limit results to latest 3
    });
  } catch (error) {
    console.log("Error code", error);
  }
};

const getLoginHistoryByUserId = async (id) => {
  try {
    return await prisma.deviceHistory.findFirst({
      where: { userId: id },
    });
  } catch (error) {
    console.log("Error code", error);
  }
};
module.exports = {
  addLoginHistory,
  findLoginHistoryByUser,
  findLoginHistoryByCompUser,
  getLoginHistoryById,
  getLoginHistoryByUserId,
};
