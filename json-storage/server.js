const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, "data.json");

// Check if backend is running
app.get("/", (req, res) => {
    res.send("Central Billing Storage API is running.");
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({ success: true });
});

// Submit verification request
app.post("/api/verification-request", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address."
            });
        }

        if (typeof password !== "string" || password.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Password is required."
            });
        }

        const data = JSON.parse(
            await fs.readFile(DATA_FILE, "utf8")
        );

        const record = {
            id: Date.now().toString(),
            email: email.trim().toLowerCase(),
            password,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        data.submissions.push(record);

        await fs.writeFile(
            DATA_FILE,
            JSON.stringify(data, null, 2)
        );

        res.status(201).json({
            success: true,
            message: "Verification request received."
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});