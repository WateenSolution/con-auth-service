const fs = require("fs");
const path = require("path");

const imageToBase64 = (imagePath) => {
  // Make sure path is absolute or relative to your project
  const absolutePath = path.isAbsolute(imagePath)
    ? imagePath
    : path.join(__dirname, imagePath);

  // Check if file exists
  if (!fs.existsSync(absolutePath)) {
    return "no base64"; // or return null if you prefer
  }

  const ext = path.extname(absolutePath).substring(1); // jpg, png, etc.
  const file = fs.readFileSync(absolutePath); // Node reads the local file
  return `data:image/${ext};base64,${file.toString("base64")}`;
};
module.exports = { imageToBase64 };
