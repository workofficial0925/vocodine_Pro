import express from "express";
import bookingRoutes from "./booking.route.js";

const router = express.Router();

// Booking routes
router.use("/bookings", bookingRoutes);

export default router;