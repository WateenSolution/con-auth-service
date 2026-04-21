const DeviceService = require("../services/device.service"); // Adjust path as needed

const DeviceController = {
  getUserLoginHistory: async (req, res) => {
    try {
      const obj = await DeviceService.getUserLoginHistory(req);
      res.status(obj.statusCode).send(obj?.response);
    } catch (error) {
      console.error("Login history error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },

  addLoginHistory: async (req, res) => {
    try {
      const obj = await DeviceService.addLoginHistory(req);
      const data = obj.response;
      res.status(obj.statusCode).send(data);
    } catch (error) {
      console.error("Add Login history error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },

  updateLoginHistory: async (req, res) => {
    try {
      const obj = await DeviceService.updateLoginHistory(req.body);
      const data = obj.response;
      res.status(obj.statusCode).send(data);
    } catch (error) {
      console.error("Update    Login history error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
};

module.exports = DeviceController;
