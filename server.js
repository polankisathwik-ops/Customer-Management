require("dotenv").config();

const express = require("express");

const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");

const customerRoutes = require("./routes/customerRoutes");

const errorHandler = require("./middleware/errorHandler");

const app = express();

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, "");

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:4173",
    ...(process.env.CLIENT_URL
        ? process.env.CLIENT_URL.split(",").map(normalizeOrigin).filter(Boolean)
        : [])
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = normalizeOrigin(origin);
        if (
            allowedOrigins.includes(normalized) ||
            /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)
        ) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Parse JSON request bodies
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Customer Management API is running"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Customer routes
app.use("/api/customers", customerRoutes);

// Unknown routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Central error handling
app.use(errorHandler);

// Start server only after DB connection
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});