const express = require("express");
const auth_router = require("./auth.routes");

const router = express.Router();

router.use("/auth", auth_router);

module.exports = router;
