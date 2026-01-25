import express from "express";
import bookingRoutes from "./booking.route.js";
import weatherRoutes from "./weather.route.js";

const router = express.Router();

// Booking routes
router.use("/bookings", bookingRoutes);
router.use("/weather", weatherRoutes);

export default router;