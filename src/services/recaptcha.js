const axios = require("axios");
const qs = require("qs");

const verifyRecaptcha = async (token, ip) => {
    try {
        if (!token) {
            console.log("ERROR: No token provided");
            return { success: false, message: "Captcha token missing" };
        }

        const payload = {
            secret: process.env.RECAPTCHA_SECRET_KEY,
            response: token,
        };
        if (ip) payload.remoteip = ip;


        const response = await axios.post(
            "https://www.google.com/recaptcha/api/siteverify",
            qs.stringify(payload),
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                timeout: 10000,
            }
        );

        if (!response.data.success) {
            console.log("Verification FAILED. Error codes:", response.data["error-codes"]);
            return {
                success: false,
                message: "Captcha verification failed",
                errorCodes: response.data["error-codes"] || [],
            };
        }
        return { success: true };

    } catch (error) {
        return { success: false, message: "Captcha verification error" };
    }
};

module.exports = verifyRecaptcha;