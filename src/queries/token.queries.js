const prisma = require("../prisma/client");

// Get all tokens with pagination, search, and status filter
const getTokens = async (data) => {
  const { page = 1, limit = 10, searchText, status } = data;
  const skip = (page - 1) * limit;
  const where = {};

  if (searchText) {
    where.OR = [
      { token: { contains: searchText } },
      { userId: { contains: searchText } },
    ];
  }
  if (status) {
    where.status = status;
  }

  const tokens = await prisma.token.findMany({
    where,
    skip,
    take: limit,
  });

  const totalCount = await prisma.token.count({ where });

  return {
    tokens: tokens,
    pagination: {
      totalPages: Math.ceil(totalCount / limit),
      pageNo: page,
      totalItems: totalCount,
    },
  };
};

const getTokenStatistics = async () => {
  // Count tokens by status
  const statusCounts = await prisma.token.groupBy({
    by: ["status"],
    _count: {
      _all: true,
    },
  });

  // Transform into { active: 10, expired: 5 }
  const statusData = statusCounts.reduce((acc, item) => {
    acc[item.status] = item._count._all;
    return acc;
  }, {});

  // Total tokens in system
  const totalTokens = await prisma.token.count();

  return {
    total: totalTokens,
    ...statusData,
  };
};

const createToken = async (data) => {
  // Remove previous tokens with matching userId, tokenType, moduleType, and userType
  await prisma.token.deleteMany({
    where: {
      userId: data.userId,
      tokenType: data.tokenType,
      moduleType: data.moduleType,
      userType: data.userType,
    },
  });

  // Create new token with latest data
  return await prisma.token.create({
    data: data,
  });
};

const getTokenByJTI = async (jti) => {
  return await prisma.token.findUnique({
    where: { jti: jti },
  });
};

const updateToken = async (jti, data) => {
  return await prisma.token.updateMany({
    where: { jti, status: "active" },
    data: data,
  });
};

const getActiveTokenByJTI = async (jti) => {
  return await prisma.token.findFirst({
    where: {
      jti: jti,
      status: "active",
    },
  });
};

const createAuthToken = async (data) => {
  // Remove previous tokens with matching userId, tokenType, moduleType, and userType
  await prisma.token.deleteMany({
    where: {
      userId: data.userId,
      tokenType: data.tokenType,
      moduleType: data.moduleType,
      userType: data.userType,
      companyId: null,
    },
  });

  // Create new token with latest data
  return await prisma.token.create({
    data: data,
  });
};

const createCompanyAuthToken = async (data) => {
  // Remove previous tokens with matching userId, tokenType, moduleType, and userType
  await prisma.token.deleteMany({
    where: {
      userId: data.userId,
      tokenType: data.tokenType,
      moduleType: data.moduleType,
      userType: data.userType,
      companyId: data.companyId,
    },
  });

  // Create new token with latest data
  return await prisma.token.create({
    data: data,
  });
};
module.exports = {
  createToken,
  getTokenByJTI,
  updateToken,
  getActiveTokenByJTI,
  createAuthToken,
  createCompanyAuthToken,
  getTokenStatistics,
  // Tokens
  getTokens,
};
