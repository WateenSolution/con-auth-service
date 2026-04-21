const prisma = require("../prisma/client");

const addLogs = async (data) => {
  // Remove previous tokens with matching userId, tokenType, moduleType, and userType
  const add_log = await prisma.eventLog.create({
    data: data,
  });

  // Create new token with latest data
  return add_log;
};

const getLogById = async (data) => {
  // Remove previous tokens with matching userId, tokenType, moduleType, and userType
  const find_log = await prisma.eventLog.findFirst({
    where: {
      ...(data.userId && { userId: data.userId }),
      id: data.id,
    },
    include: {
      device: true,
    },
  });
  return find_log;
};

const getLogs = async (data) => {
  const page = parseInt(data.page, 10) || 1;
  const limit = parseInt(data.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const whereClause = {
    userId: data.userId,
    moduleType: data.moduleType,
    ...(data.moduleId && { moduleId: data.moduleId }),
    ...(data.isEnterprise !== undefined && {
      isEnterprise: data.isEnterprise,
    }),
    ...(data.companyId && { companyId: data.companyId }),
    ...(data.status && { status: data.status }),
    ...(data.category && { category: data.category }),
    ...(data.searchText && {
      name: {
        contains: data.searchText.trim(),
        mode: "insensitive",
      },
    }),
  };

  const totalItems = await prisma.eventLog.count({
    where: whereClause,
  });

  const logs = await prisma.eventLog.findMany({
    where: whereClause,
    include: {
      device: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    skip,
    take: limit,
  });

  const totalPages = Math.ceil(totalItems / limit);
  const remainingPages = totalPages - page > 0 ? totalPages - page : 0;

  return {
    logs,
    pagination: {
      totalItems,
      totalPages,
      currentPage: page,
      remainingPages,
      limit,
    },
  };
};

const getAllLogs = async (data) => {
  const whereClause = {
    userId: data.userId,
    moduleType: data.moduleType,
    ...(data.moduleId && { moduleId: data.moduleId }),
    isEnterprise: data.isEnterprise == "true" ? true : false,
    ...(data.companyId && { companyId: data.companyId }),
    ...(data.status && { status: data.status }),
    ...(data.category && { category: data.category }),
    ...(data.searchText && {
      name: {
        contains: data.searchText.trim(),
        mode: "insensitive",
      },
    }),
  };

  const logs = await prisma.eventLog.findMany({
    where: whereClause,
    include: {
      device: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return logs;
};

module.exports = {
  addLogs,
  getLogs,
  getLogById,
  getAllLogs,
};
