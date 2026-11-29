// SAM WA DP DOWNLOADER BACKEND

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// SERVER PORT
const PORT = process.env.PORT || 3000;

// MAYTAPI SETTINGS
const PRODUCT_ID = process.env.MAYTAPI_PRODUCT_ID;
const PHONE_ID = process.env.MAYTAPI_PHONE_ID;
const API_TOKEN = process.env.MAYTAPI_TOKEN;


// HOME PAGE
app.get("/", (req, res) => {
    res.send("SAM WA DP Downloader Backend is running!");
});


// PROFILE PICTURE API
app.get("/api/profile-picture", async (req, res) => {

    try {

        // GET PHONE NUMBER
        let number = req.query.number;

        if (!number) {
            return res.status(400).json({
                success: false,
                message: "Please enter a WhatsApp number."
            });
        }

        // REMOVE SPACES, +, DASHES AND BRACKETS
        number = number.replace(/[\s+()-]/g, "");

        // VALIDATE NUMBER
        if (!/^[1-9]\d{7,14}$/.test(number)) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number."
            });
        }

        // CHECK API SETTINGS
        if (!PRODUCT_ID || !PHONE_ID || !API_TOKEN) {
            return res.status(500).json({
                success: false,
                message: "Backend API settings are missing."
            });
        }

        // MAYTAPI REQUEST
        const apiUrl =
            `https://api.maytapi.com/api/${PRODUCT_ID}/${PHONE_ID}/getProfileImage?number=${number}`;

        const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
                "x-maytapi-key": API_TOKEN
            }
        });

        const data = await response.json();

        // CHECK MAYTAPI RESPONSE
        if (!response.ok || !data.success || !data.data) {
            return res.status(404).json({
                success: false,
                message: "Profile picture is unavailable or private."
            });
        }

        // RETURN PICTURE URL
        res.json({
            success: true,
            picture: data.data
        });

    } catch (error) {

        console.error("Profile picture error:", error);

        res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again."
        });

    }

});


// START SERVER
app.listen(PORT, () => {
    console.log(`SAM WA Backend running on port ${PORT}`);
});
