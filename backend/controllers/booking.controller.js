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
      city,
      countryCode,
    } = req.body;

    if (!customerName || !numberOfGuests || !bookingDate || !bookingTime) {
      return res
        .status(400)
        .json({ message: "Missing required booking fields" });
    }

    // Generate unique booking ID
    const bookingId = uuidv4();

    // Fetch weather for booking date
    const weatherInfo = await getWeatherForDate(bookingDate, city, countryCode);

    // Seating preference based on weather
    let seatingPreference = "indoor";

    if (weatherInfo.condition.toLowerCase().includes("clear")) {
      seatingPreference = "outdoor";
    }

    const newBooking = new Booking({
      bookingId,
      customerName,
      numberOfGuests,
      bookingDate,
      bookingTime,
      cuisinePreference,
      specialRequests,
      weatherInfo,
      seatingPreference,
      status: "confirmed",
    });

    const savedBooking = await newBooking.save();

    res.status(201).json(savedBooking);
  } catch (error) {
    console.error("Error creating booking:", error.message);
    res.status(500).json({ message: "Server error creating booking" });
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
