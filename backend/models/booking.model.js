import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
    {
        bookingId: {
            type: String,
            required: true,
            unique: true,
        },
        customerName: {
            type: String,
            required: true,
            trim: true,
        },
        customerEmail: {
            type: String,
            trim: true,
            lowercase: true,
        },
        numberOfGuests: {
            type: Number,
            required: true,
            min: 1,
        },
        bookingDate: {
            type: Date,
            required: true,
        },
        bookingTime: {
            type: String,
            required: true,
        },
        cuisinePreference: {
            type: String,
            trim: true,
        },
        specialRequests: {
            type: String,
            trim: true,
        },
        weatherInfo: {
            type: Object, // Will store temperature, condition, etc.
            default: {},
        },
        seatingPreference: {
            type: String, // "indoor" or "outdoor"
            enum: ["indoor", "outdoor"],
            default: "indoor",
        },
        status: {
            type: String,
            enum: ["confirmed", "pending", "cancelled"],
            default: "confirmed",
        },
    },
    { timestamps: true },
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;