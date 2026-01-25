import React, { useState, useEffect, useRef } from "react";
import VoiceAssistant from "../components/VoiceAssistant";
import BookingSummary from "../components/BookingSummary";
import AgentBubble from "../components/AgentBubble";
import LoadingIndicator from "../components/LoadingIndicator";
import { createBooking, getWeatherForDate, getAvailableSlots } from "../services/api";
import { parseDate } from "chrono-node";

// --- Helpers ---
const textToNumber = (text) => {
  const numberMap = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const digitMatch = text.match(/\d+/);
  if (digitMatch) return parseInt(digitMatch[0]);
  const words = text.toLowerCase().split(/\s+/);
  for (const word of words) {
    if (numberMap[word]) return numberMap[word];
  }
  return null;
};

// Converts "8 PM" or "8" or "8:00" to "8:00 PM"
const normalizeTime = (text) => {
  const match = text.match(/(\d+)(?::(\d+))?\s*(am|pm)?/i);
  if (!match) return text;
  let hour = match[1];
  let minutes = match[2] || "00";
  let ampm = match[3] ? match[3].toUpperCase() : "";

  // Intelligent guessing for dinner/lunch hours if AM/PM is missing
  if (!ampm) {
    const h = parseInt(hour);
    ampm = (h >= 1 && h <= 6) || (h >= 7 && h <= 11) ? "PM" : "AM";
  }
  return `${hour}:${minutes} ${ampm}`;
};

const speak = (text) => {
  if (!text || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  utterance.voice = voices.find((v) => v.lang === "en-IN") || voices[0];
  window.speechSynthesis.speak(utterance);
};

function Home() {
  const initialBookingData = {
    numberOfGuests: 0,
    bookingDate: null,
    bookingTime: "",
    cuisinePreference: "",
    specialRequests: "",
    seatingPreference: "",
  };

  const [step, setStep] = useState(null);
  const [assistantActivated, setAssistantActivated] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [agentMessage, setAgentMessage] = useState("");
  const [bookingData, setBookingData] = useState(initialBookingData);
  const [isLoading, setIsLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);

  const handleReset = () => {
    setBookingData(initialBookingData);
    setAssistantActivated(false);
    setIsSuccess(false);
    setStep(null);
    setAvailableSlots([]);
  };

  const handleActivateAssistant = () => {
    setIsSuccess(false);
    setAssistantActivated(true);
    const greeting = "Welcome to VocoDine! How can I help you today?";
    setAgentMessage(greeting);
    setStep(-1); 
    setTimeout(() => speak(greeting), 300);
  };

  const handleUserMessage = async (message) => {
    if (!message.trim()) return;
    const input = message.toLowerCase();

    if (step === -1) {
      const isBooking = input.includes("book") || input.includes("reservation") || input.includes("table");
      if (isBooking) {
        const resp = "I'd be happy to help! How many guests for the reservation?";
        setAgentMessage(resp); speak(resp); setStep(0);
      } else {
        const resp = "I specialize in bookings. Would you like to reserve a table?";
        setAgentMessage(resp); speak(resp);
      }
    } 

    else if (step === 0) {
      const count = textToNumber(input);
      if (!count) { speak("How many guests for the booking?"); return; }
      setBookingData(prev => ({ ...prev, numberOfGuests: count }));
      const resp = `Got it, ${count} guests. For what date?`;
      setAgentMessage(resp); speak(resp); setStep(1);
    }

    else if (step === 1) {
      const parsed = parseDate(input);
      if (!parsed) { speak("Sorry, what date was that?"); return; }
      
      const dateStr = parsed.toISOString().split("T")[0];
      setIsLoading(true);
      try {
        const [weather, slots] = await Promise.all([
          getWeatherForDate(dateStr),
          getAvailableSlots(dateStr)
        ]);
        setIsLoading(false);

        if (slots.length === 0) {
          const msg = "We are fully booked that day. Could we try another date?";
          setAgentMessage(msg); speak(msg); return;
        }

        setAvailableSlots(slots);
        setBookingData(prev => ({ ...prev, bookingDate: parsed }));
        const friendlyDate = parsed.toDateString();
        let advice = weather.condition.toLowerCase().includes("rain")
          ? `It might rain on ${friendlyDate}. I'd recommend indoor seating.`
          : `Weather looks great for ${friendlyDate}! Prefer indoor or outdoor?`;
        
        setAgentMessage(advice); speak(advice); setStep(2);
      } catch (e) {
        setIsLoading(false); speak("Error checking availability. Try the date again?");
      }
    }

    else if (step === 2) {
      const choice = input.includes("outdoor") ? "outdoor" : "indoor";
      setBookingData(prev => ({ ...prev, seatingPreference: choice }));
      const slotsMsg = `Excellent. Available times are: ${availableSlots.join(", ")}. What time works?`;
      setAgentMessage(slotsMsg); speak(slotsMsg); setStep(3);
    }

    else if (step === 3) {
      const normalized = normalizeTime(input);
      if (!availableSlots.includes(normalized)) {
        const msg = `Sorry, ${normalized} is not available. Please pick from: ${availableSlots.join(", ")}`;
        setAgentMessage(msg); speak(msg); return;
      }

      setBookingData(prev => ({ ...prev, bookingTime: normalized }));
      const resp = "Which cuisine do you prefer?";
      setAgentMessage(resp); speak(resp); setStep(4);
    }

    else if (step === 4) {
      setBookingData(prev => ({ ...prev, cuisinePreference: message }));
      const resp = "Any special requests?";
      setAgentMessage(resp); speak(resp); setStep(5);
    }

    else if (step === 5) {
      setBookingData(prev => ({ ...prev, specialRequests: message }));
      const resp = "Please check the summary and say yes to confirm!";
      setAgentMessage(resp); speak(resp); setStep(6);
    }

    else if (step === 6) {
      if (input.includes("yes") || input.includes("confirm")) {
        setIsLoading(true);
        try {
          await createBooking(bookingData);
          speak("Confirmed! We've reserved your table. Thank you!");
          setIsSuccess(true); setAssistantActivated(false);
        } catch (e) {
          const errorMsg = e.response?.data?.message || "Error saving booking.";
          speak(errorMsg);
        }
        setIsLoading(false);
      } else {
        speak("No problem!, I have cancelled your request. Let me know if you would like to try again."); handleReset();
      }
    }
  };

  return (
    <div className="app-container">
      <h1>VocoDine</h1>
      {!assistantActivated && !isSuccess ? (
        <button onClick={handleActivateAssistant} className="btn-primary">Start New Booking</button>
      ) : isSuccess ? (
        <div className="assistant-card" style={{ borderTop: "5px solid #2ecc71" }}>
          <h2>✓ Booking Confirmed!</h2>
          <button onClick={handleReset} className="btn-primary">New Booking</button>
        </div>
      ) : (
        <div className="assistant-card">
          <AgentBubble message={agentMessage} />
          {isLoading ? (
            <LoadingIndicator />
          ) : (
            <>
              {step === 6 && <BookingSummary data={bookingData} />}
              <VoiceAssistant onUserMessage={handleUserMessage} />
            </>
          )}
          <button onClick={handleReset} className="btn-reset">Cancel</button>
        </div>
      )}
    </div>
  );
}

export default Home;