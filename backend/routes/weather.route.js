import express from "express";
import { fetchWeather } from "../controllers/booking.controller.js";

const router = express.Router();

router.get("/", fetchWeather);

export default router;
