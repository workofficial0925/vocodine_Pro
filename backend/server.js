import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8082;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

app.get("/api/health", (req, res) => {
    res.send("Vocodine backend is running!");
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running successfully on PORT: ${PORT}`);
});