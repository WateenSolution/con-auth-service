const httpStatus = require("http-status");
const LogService = require("../services/log.service");
const { chromium } = require("playwright");

const LogController = {
  addLogs: async (req, res) => {
    try {
      const obj = await LogService.addLogs(req);
      const data = obj.response?.data?.data;
      const { message } = obj.response;
      res.status(obj.statusCode).send(obj.response);
    } catch (e) {
      console.log(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  getLogs: async (req, res) => {
    try {
      const obj = await LogService.getLogs(req);
      const data = obj.response;
      res.status(obj.statusCode).send(data);
    } catch (e) {
      console.log(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  getLogById: async (req, res) => {
    try {
      const obj = await LogService.getLogById(req);
      const data = obj.response;
      res.status(obj.statusCode).send(data);
    } catch (e) {
      console.log(e);
      res.status(httpStatus.status.INTERNAL_SERVER_ERROR).send(e);
    }
  },

  // download Contract
  downloadLogs: async (req, res) => {
    try {
      const obj = await LogService.downloadLogs(req);
      const data = obj.response.data;

      const browser = await chromium.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      // Allow self-signed HTTPS for your server
      const context = await browser.newContext({
        ignoreHTTPSErrors: true,
      });

      const page = await context.newPage();

      if (data?.html) {
        await page.setContent(data.html);

        await page.waitForLoadState("domcontentloaded");

        const pdfBuffer = await page.pdf({
          format: "A4",
          printBackground: true,
        });

        res.setHeader("Content-Type", data?.content_type || "application/pdf");
        res.setHeader("Content-Disposition", 'inline; filename="report.pdf"');
        res.send(pdfBuffer);

        await browser.close();
      } else {
        res.status(obj.statusCode).json(obj.response);
      }
    } catch (error) {
      console.error("Download contract error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
};

module.exports = LogController;
