// src/services/userService.js
'use strict';

const axios = require('axios');
const { getCache, setCache } = require('wdp2-common-libraries');

async function getUserData(userId, token) {
  const cacheKey = `user:${userId}`;

  // Check if already cached
  const cachedUser = getCache(cacheKey);
  if (cachedUser) return cachedUser;

  // Fetch from user-service
  const { data } = await axios.get(
    `${process.env.USER_BASE_URL}/${userId}`,
    {
      headers: {
        Authorization: `${token}`,
      },
    }
  );

  const user = extractUserData(data?.data);

  // Store in cache for 10 minutes
  setCache(cacheKey, user, 10 * 60 * 1000);

  return user;
}

async function getCompanyUserData(userId, token) {
  const cacheKey = `company:user:${userId}`;

  // Check if already cached
  const cachedUser = getCache(cacheKey);
  if (cachedUser) return cachedUser;

  // Fetch from user-service
  const { data } = await axios.get(
    `${process.env.COMPANY_BASE_URL}/${userId}`,
    {
      headers: {
        Authorization: `${token}`,
      },
    }
  );

  const user = extractUserData(data?.data);

  // Store in cache for 10 minutes
  setCache(cacheKey, user, 10 * 60 * 1000);

  return user;
}

function extractUserData(data) {
  if (!data) return null;

  const {
    id: userId,
    firstName,
    lastName,
    username,
    email,
    imageUrl,
    isVerified: verified,
    isActive,
  } = data;

  const name = [firstName, lastName].filter(Boolean).join(' ');

  return {
    userId,
    name,
    username,
    email,
    imageUrl,
    verified,
    isActive,
  };
}

const getLogsWithUserData = async (data = [], token, isEnterprise = false) => {
  const result = [];

  for (const item of data) {
    let user;

    try {
      user =
        isEnterprise === 'true'
          ? await getCompanyUserData(item?.userId, token)
          : await getUserData(item.userId, token);
    } catch (error) {
      console.log(
        `Failed to fetch user data for userId: ${item.userId}`,
        error
      );

      // fallback
      user = {
        userId: item.userId,
        email: item.email || null,
        username: 'Anonymous',
      };
    }

    result.push({
      ...item,
      user,
    });
  }

  return result;
};

async function getContractById(contractId, token) {
  try {
    const contract = await axios.get(
      `${process.env.CONTRACT_BASE_URL}/contract-detail?id=${contractId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `${token}`,
        },
      }
    );

    return { code: 200, contract: contract.data?.data };
  } catch (error) {
    console.log('Unable to get contract data', error?.response?.data);
    return (
      error?.response?.data || {
        code: 500,
        message: 'Internal Server Error',
      }
    );
  }
}

async function getCompanyContractById(contractId, companyId, token) {
  try {
    const contract = await axios.get(
      `${process.env.CONTRACT_BASE_URL}/company/contract-detail?id=${contractId}&companyId=${companyId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `${token}`,
        },
      }
    );

    return { code: 200, contract: contract.data?.data };
  } catch (error) {
    console.log('Unable to get contract data', error?.response?.data);
    return (
      error?.response?.data || {
        code: 500,
        message: 'Internal Server Error',
      }
    );
  }
}

module.exports = {
  getUserData,
  getCompanyUserData,
  extractUserData,
  getLogsWithUserData,
  getContractById,
  getCompanyContractById,
};
