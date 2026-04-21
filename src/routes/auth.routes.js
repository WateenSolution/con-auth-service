const { Router } = require("express");
const AuthController = require("../controllers/auth.controller");
const DeviceController = require("../controllers/device.controller");
const LogController = require("../controllers/log.controller");

const validate = require("../utils/validations");
const {
  configureMulter,
  auth,
} = require("wdp2-common-libraries");
const TokenController = require("../controllers/token.controller"); // Rename if you have a dedicated TokenController
const { fileTypeConfigurations } = require("../utils/allowedFileTypes");

const auth_router = Router();

auth_router.post("/login", validate("auth", "login"), AuthController.login);
auth_router.post("/logout", auth, AuthController.logout);
auth_router.post(
  "/signup",
  validate("auth", "create-user"),
  AuthController.signUp
);

auth_router.post(
  "/forget-password",
  validate("auth", "forgetPassword"),
  AuthController.forgetPassword
);

auth_router.post("/create-account", auth, AuthController.createUpdateAccount);
auth_router.post(
  "/login/social",
  validate("auth", "social"),
  AuthController.socialLogin
);

auth_router.post("/uae_pass/sync", AuthController.syncUAEPass);

auth_router.post("/send-otp", AuthController.sendOtp);
auth_router.post("/verify-otp", AuthController.verifyOtp);

auth_router.put(
  "/set-password",
  validate("auth", "setPassword"),
  AuthController.setPassword
);

// change password
auth_router.put(
  "/change-password",
  auth,
  validate("auth", "changePassword"),
  AuthController.changePassword
);

// ************* Attachment Routes **********

auth_router.post(
  "/add-attachments",
  configureMulter(fileTypeConfigurations.files),
  AuthController.addAttachments
);

auth_router.put(
  "/update-attachments",
  configureMulter(fileTypeConfigurations.files),
  AuthController.updateAttachments
);

auth_router.delete("/delete-attachments/:id", AuthController.deleteAttachments);

auth_router.post("/get-attachments", AuthController.getAttachments);

auth_router.post(
  "/upload-video",
  auth,
  configureMulter(fileTypeConfigurations.video),
  AuthController.uploadVideo
);

// Device History
auth_router.get("/device/history", auth, DeviceController.getUserLoginHistory);
auth_router.post("/device/add", DeviceController.addLoginHistory);
auth_router.post("/device/update", DeviceController.updateLoginHistory);

// Event Logs
auth_router.post("/event-log", auth, LogController.addLogs);
auth_router.get("/event-logs", auth, LogController.getLogs);
auth_router.get("/event-log", auth, LogController.getLogById);
auth_router.get("/download-logs", auth, LogController.downloadLogs);

// Token Servive

auth_router.post(
  "/generate-token",
  TokenController.generateToken // Or TokenController.generateToken if you have a dedicated method
);

auth_router.post("/verify-token", TokenController.validateToken);
auth_router.put("/update-token", TokenController.updateToken);
auth_router.get("/get-token", auth, TokenController.getToken);
auth_router.post("/tokens", auth, TokenController.getTokens);
auth_router.post("/token/statistics", auth, TokenController.getStatistics);

module.exports = auth_router;
