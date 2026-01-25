// Booking API routes

import express from "express";
import {
  createBooking,
  deleteBooking,
  getAllBookings,
  getBookingById,
  getAvailableSlots,
} from "../controllers/booking.controller.js";

const router = express.Router();

// POST /api/bookings - create a new booking
router.post("/", createBooking);

// GET /api/bookings - get all bookings
router.get("/", getAllBookings);

// GET /api/bookings/available-slots - get calender availability
router.get("/available-slots", getAvailableSlots);

// GET /api/bookings/:id - get a single booking by bookingId
router.get("/:id", getBookingById);

// DELETE /api/bookings/:id - delete a booking by bookingId
router.delete("/:id", deleteBooking);

export default router;