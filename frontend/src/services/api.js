// Centralized API service for backend communication
// Uses axios to talk to Node + Express backend

import axios from "axios";

// Base backend URL
const API = axios.create({
    baseURL: "http://localhost:8082/api",
});

/**
 * Create a new restaurant booking
 */
export const createBooking = async (bookingData) => {
    const response = await API.post("/bookings", bookingData);
    return response.data;
};

/**
 * Fetch all bookings
 */
export const getAllBookings = async () => {
    const response = await API.get("/bookings");
    return response.data;
};

/**
 * Fetch a single booking by bookingId
 */
export const getBookingById = async (bookingId) => {
    const response = await API.get(`/bookings/${bookingId}`);
    return response.data;
};

/**
 * Delete a booking by bookingId
 */
export const deleteBooking = async (bookingId) => {
    const response = await API.delete(`/bookings/${bookingId}`);
    return response.data;
};

export const getWeatherForDate = async (date, location = "Mumbai") => {
    try {
        const res = await API.get(`/weather?date=${date}&location=${location}`);
        return res.data;
    } catch (err) {
        return { advice: "I couldn't get the weather, but indoor seating is available." };
    }
};

export const getAvailableSlots = async (date) => {
    try {
        const response = await API.get(`/bookings/available-slots?date=${date}`);
        return response.data;
    } catch (err) {
        console.error("Error fetching slots", err);
        return [];
    }
};