const bodyParser = require("body-parser");
const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const httpStatus = require("http-status");
const routes = require("./routes/index");
const { returnError } = require("wdp2-common-libraries");

const app = express();
// ✅ MUST be before routes
app.set("trust proxy", true);
app.use(helmet());
app.use(express.json());
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));

// CORS
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.options("/*", cors());

// 👇 Simple Root route
app.get("/", (req, res) => {
  res.status(200).json({ message: "Server Connected Successfully" });
});

// 👇 All API Routes
app.use("/api", routes);

// 👇 404 Error handler (MUST be after all routes)
app.use((req, res, next) => {
  const errorResponse = returnError(
    httpStatus.status.NOT_FOUND,
    "Network error"
  );
  res.status(errorResponse.statusCode).send(errorResponse.response);
});

module.exports = app;
