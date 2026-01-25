// Handles all booking-related operations
// Includes creating booking, fetching bookings, delete bookings
// Integrates weather API to suggest indoor/outdoor seating
import { v4 as uuidv4 } from "uuid";
import { getWeatherForDate } from "../config/weather.js";
import Booking from "../models/booking.model.js";

/**
 * Create a new booking
 * POST /api/bookings
 */
export const createBooking = async (req, res) => {
  try {
    const {
      customerName,
      numberOfGuests,
      bookingDate,
      bookingTime,
      cuisinePreference,
      specialRequests,
      seatingPreference // Collected via user voice choice
    } = req.body;

    // Optional: Log weather one last time for the DB record
    const weather = await getWeatherForDate(bookingDate, "Mumbai");

    const newBooking = new Booking({
      bookingId: uuidv4(),
      customerName: customerName || "Guest",
      numberOfGuests,
      bookingDate,
      bookingTime,
      cuisinePreference,
      specialRequests,
      weatherInfo: weather,
      seatingPreference, 
      status: "confirmed",
    });

    const saved = await newBooking.save();
    res.status(201).json(saved);
  } catch (error) {
    console.error("Database Save Error:", error.message);
    res.status(500).json({ message: "Server error saving booking" });
  }
};

/**
 * Get all bookings
 * GET /api/bookings
 */
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error.message);
    res.status(500).json({ message: "Server error fetching bookings" });
  }
};

/**
 * Get booking by ID
 * GET /api/bookings/:id
 */
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findOne({ bookingId: id });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(200).json(booking);
  } catch (error) {
    console.error("Error fetching booking: ", error.message);
    res.status(500).json({ message: "Server error fetching booking" });
  }
};

/**
 * Delete booking by ID
 * DELETE /api/bookings/:id
 */
export const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteBooking = await Booking.findOneAndDelete({ bookingId: id });

    if (!deleteBooking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(200).json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error("Error deleting booking: ", error.message);
    res.status(500).json({ message: "Server error deleting booking" });
  }
};


export const fetchWeather = async (req, res) => {
  try {
    const { date, location } = req.query;
    const data = await getWeatherForDate(date, location);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};