const axios = require("axios");
const httpStatus = require("http-status");
const { returnError, returnSuccess } = require("wdp2-common-libraries");
const prisma = require("../prisma/client");

// 🔹 Company User Finder
const findCompanyUser = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.COMPANY_BASE_URL}/find-user`,
      data
    );
    return returnSuccess(
      httpStatus.OK,
      "Company User logged in successfully!",
      response?.data
    );
  } catch (error) {
    console.error("Error finding company user:", error.response?.data);
    return returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );
  }
};

const addCompanyUser = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.COMPANY_BASE_URL}/add-update-user`,
      data
    );
    return returnSuccess(
      httpStatus.OK,
      "Company User added successfully!",
      response?.data
    );
  } catch (error) {
    console.error("Error adding company user data:", error.response?.data);
    return returnError(
      error?.response?.status || 400,
      error?.response?.data?.message
    );
  }
};

const updateCompanyUser = async (data, token) => {
  try {
    const response = await axios.put(
      `${process.env.COMPANY_BASE_URL}/update-user`,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "Company User added successfully!",
      response?.data
    );
  } catch (error) {
    console.error("Error updating company user:", error.response?.data);
    return returnError(
      error?.response?.status || 400,
      error?.response?.data?.message
    );
  }
};

const signupCompanyUser = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.COMPANY_BASE_URL}/signup-user`,
      data
    );
    return returnSuccess(
      httpStatus.OK,
      "Company User SignUp successfully!",
      response?.data
    );
  } catch (error) {
    console.error(
      "Error calling company user signup service:",
      error.response?.data
    );
    return returnError(
      error?.response?.status || 400,
      error?.response?.data?.message
    );
  }
};

// 🔹 Normal User Finder
const findUser = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/find`,
      data
    );

    return returnSuccess(
      httpStatus.status.OK,
      "User logged in successfully!",
      response?.data
    );
  } catch (error) {
    console.error("Error calling user service:", error.response?.data);
    return returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );
  }
};

const addUser = async (data) => {
  try {
    const response = await axios.post(`${process.env.USER_BASE_URL}/add`, data);
    return returnSuccess(
      httpStatus.OK,
      "User SignUp successfully!",
      response?.data
    );
  } catch (error) {
    console.error("Error calling user signup service:", error.response?.data);
    return returnError(
      error?.response?.status || 400,
      error?.response?.data?.message
    );
  }
};

const signupUser = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/signup-user`,
      data
    );
    return returnSuccess(
      httpStatus.OK,
      "User SignUp successfully!",
      response?.data
    );
  } catch (error) {
    console.error("Error calling user signup service:", error.response?.data);
    return returnError(
      error?.response?.status || 400,
      error?.response?.data?.message
    );
  }
};

const findUserById = async (data) => {
  try {
    const response = await axios.get(`${process.env.USER_BASE_URL}/${data}`);
    return response?.data;
  } catch (error) {
    console.error("Error calling user service:", error.response?.data);
    const response = returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );
    return response;
  }
};

const findCompanyUserById = async (id) => {
  try {
    const response = await axios.get(`${process.env.COMPANY_BASE_URL}/${id}`);
    return response?.data;
  } catch (error) {
    console.error("Error finding company user by ID:", error.response?.data);
    const response = returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );
    return response;
  }
};

const getUAEPassData = async (code, redirect_uri) => {
  try {
    const tokenRes = await axios.post(
      `${process.env.UAE_PASS_LOGIN}/token`,
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirect_uri,
        client_id: "sandbox_stage",
        client_secret: "sandbox_stage",
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const accessToken = tokenRes.data.access_token;
    const userInfo = await axios.get(`${process.env.UAE_PASS_LOGIN}/userinfo`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return returnSuccess(
      httpStatus.OK,
      "UAE Pass data retrieved successfully",
      userInfo.data
    );
  } catch (error) {
    console.error("Error calling UAE Pass Api:", error?.response?.data);
    const response = returnError(
      httpStatus.BAD_REQUEST,
      error?.response?.data?.error_description || "Invalid UAE Pass"
    );
    return response;
  }
};

const sendOtp = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/send-otp`,
      data
    );
    return returnSuccess(httpStatus.OK, "OTP Send Successfully!", {});
  } catch (error) {
    console.error("Error calling OTP send user service:", error.response?.data);
    const response = returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );

    return response;
  }
};
const forgotPassword = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/forgot-password`,
      data
    );

    return returnSuccess(
      httpStatus.OK,
      "Password reset link sent successfully!",
      {}
    );
  } catch (error) {
    console.error("Error calling forgot password API:", error.response?.data);

    const response = returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );

    return response;
  }
};
const updateUserPassword = async (identifier, newPassword, type = "email") => {
  try {
    // Build request body dynamically
    const payload = {
      password: newPassword,
    };
    payload[type] = identifier; // Either email or phoneNumber

    const response = await axios.put(
      `${process.env.USER_BASE_URL}/reset-password`,
      payload
    );

    return returnSuccess(
      httpStatus.OK,
      "Password updated successfully!",
      response?.data
    );
  } catch (error) {
    console.error("Error updating user password:", error.response?.data);
    return returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );
  }
};
const updateCompanyPassword = async (
  identifier,
  newPassword,
  type = "email"
) => {
  try {
    // Build request body dynamically
    const payload = {
      password: newPassword,
    };
    payload[type] = identifier; // Either email or phoneNumber

    const response = await axios.put(
      `${process.env.COMPANY_BASE_URL}/reset-password`,
      payload
    );

    return returnSuccess(
      httpStatus.OK,
      "Password updated successfully!",
      response?.data
    );
  } catch (error) {
    console.error("Error updating user password:", error.response?.data);
    return returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );
  }
};

const verifyOtp = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/verify-otp`,
      data
    );
    return returnSuccess(
      httpStatus.OK,
      "OTP verified Successfully!",
      response?.data
    );
  } catch (error) {
    console.error(
      "Error calling OTP verify user service:",
      error.response?.data
    );
    const response = returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );

    return response;
  }
};

const uploadAttachments = async (data) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/add-attachments`,
      data
    );
    return returnSuccess(
      httpStatus.OK,
      "Attachments Uploaded Successfully!",
      response?.data
    );
  } catch (error) {
    console.error(
      "Error calling Upload Attachment user service:",
      error.response?.data
    );
    const response = returnError(
      error?.response?.data?.statusCode || 400,
      error?.response?.data?.message,
      error?.response?.data?.code || 4266,
    );

    return response;
  }
};

const addCompanyAttachments = async (data, token) => {
  try {
    const response = await axios.post(
      `${process.env.COMPANY_BASE_URL}/add-attachments`,
      data,
      {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "Company Attachments Uploaded Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error calling Company Upload Attachment service:",
      error?.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

const addUserAttachments = async (data, token) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/upload-attachments`,
      data,
      {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "User Attachments Uploaded Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error calling User Upload Attachment service:",
      error.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

const getCompanyAttachments = async (data, token) => {
  try {
    const response = await axios.post(
      `${process.env.COMPANY_BASE_URL}/get-attachments`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "Company Attachments Fetched Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error calling Get  Company Attachment service:",
      error.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

const getUserAttachments = async (data, token) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/get-attachments`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "User Attachments Fetched Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error calling Deleting User Attachment service:",
      error.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};
const deleteUserAttachment = async (id, data, token) => {
  try {
    const response = await axios.delete(
      `${process.env.USER_BASE_URL}/attachment/${id}`,
      {
        headers: {
          Authorization: token,
        },
        data,
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "User Attachments Deleted Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error calling Get User Attachment service:",
      error.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

const deleteCompanyAttachment = async (id, data, token) => {
  try {
    const response = await axios.delete(
      `${process.env.COMPANY_BASE_URL}/delete-attachments/${id}`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "Company Attachments Deleted Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error calling Delete Company Attachment service:",
      error.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

const updateCompanyAttachments = async (data, token) => {
  try {
    const response = await axios.put(
      `${process.env.COMPANY_BASE_URL}/update-attachments`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "Company Attachments Updated Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error calling Company Updated Attachment service:",
      error?.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

const updateUserAttachments = async (data, token) => {
  try {
    const response = await axios.put(
      `${process.env.USER_BASE_URL}/update-attachments`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "User Attachments Updated Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error calling User Updated Attachment service:",
      error?.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};
const uploadCompanyVideo = async (data, token) => {
  try {
    const response = await axios.post(
      `${process.env.COMPANY_BASE_URL}/upload-video`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    // return response;
    return returnSuccess(
      httpStatus.OK,
      "Company Video Updated Successfully!",
      response?.data
    );
  } catch (error) {
    console.error(
      "Error Uploading Company Attachment service:",
      error?.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};
const uploadUserVideo = async (data, token) => {
  try {
    const response = await axios.post(
      `${process.env.USER_BASE_URL}/upload-video`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "User Video Updated Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error Uploading User Attachment service:",
      error?.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

// change password
const changeUserPassword = async (data, token) => {
  try {
    const response = await axios.put(
      `${process.env.USER_BASE_URL}/change-password`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "User Password Changed Successfully!",
      response?.data?.data
    );
  } catch (error) {
    console.error(
      "Error Updating User Password service:",
      error?.response?.data?.message
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

// change company user password
const changeCompanyPassword = async (data, token) => {
  try {
    const response = await axios.put(
      `${process.env.COMPANY_BASE_URL}/change-password`,
      data,
      {
        headers: {
          Authorization: token, // forward token here
        },
      }
    );
    return returnSuccess(
      httpStatus.OK,
      "Company Password Changed Successfully!"
    );
  } catch (error) {
    console.error(
      "Error Updating Company Password service:",
      error?.response?.data
    );
    return returnError(error?.status, error?.response?.data?.message);
  }
};

module.exports = {
  findUser,
  findUserById,
  findCompanyUserById,
  updateCompanyUser,
  addUser,
  signupUser,
  getUAEPassData,
  sendOtp,
  verifyOtp,
  uploadAttachments,
  findCompanyUser,
  addCompanyUser,
  updateUserPassword,
  updateCompanyPassword,
  signupCompanyUser,
  addCompanyAttachments,
  addUserAttachments,
  getCompanyAttachments,
  getUserAttachments,
  deleteUserAttachment,
  deleteCompanyAttachment,
  updateCompanyAttachments,
  updateUserAttachments,
  uploadCompanyVideo,
  uploadUserVideo,
  changeUserPassword,
  changeCompanyPassword,
};
