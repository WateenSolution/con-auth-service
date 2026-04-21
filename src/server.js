const app = require("./app.js"); // CommonJS require statement
const dotenv = require("dotenv");

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Auth Service is running on port ${PORT}`);
});
