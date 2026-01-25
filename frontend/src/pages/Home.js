import React, { useState, useEffect, useRef } from "react";
import VoiceAssistant from "../components/VoiceAssistant";
import BookingSummary from "../components/BookingSummary";
import AgentBubble from "../components/AgentBubble";
import LoadingIndicator from "../components/LoadingIndicator";
import { createBooking, getWeatherForDate } from "../services/api";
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

  const handleReset = () => {
    setBookingData(initialBookingData);
    setAssistantActivated(false);
    setIsSuccess(false);
    setStep(null);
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

    // STEP -1: Detect Booking Intent
    if (step === -1) {
      const isBooking = input.includes("book") || input.includes("reservation") || input.includes("table");
      if (isBooking) {
        const resp = "I'd be happy to help! How many guests for the reservation?";
        setAgentMessage(resp);
        speak(resp);
        setStep(0);
      } else {
        const resp = "I specialize in bookings. Would you like to reserve a table?";
        setAgentMessage(resp);
        speak(resp);
      }
    } 

    // STEP 0: Guests
    else if (step === 0) {
      const count = textToNumber(input);
      if (!count) {
        speak("How many guests for the booking?");
        return;
      }
      setBookingData(prev => ({ ...prev, numberOfGuests: count }));
      const resp = `Got it, ${count} guests. For what date?`;
      setAgentMessage(resp);
      speak(resp);
      setStep(1);
    }

    // STEP 1: Date & Weather
    else if (step === 1) {
      const parsed = parseDate(input);
      if (!parsed) {
        speak("Sorry, what date was that?");
        return;
      }
      setIsLoading(true);
      const weather = await getWeatherForDate(parsed.toISOString().split("T")[0]);
      setIsLoading(false);

      setBookingData(prev => ({ ...prev, bookingDate: parsed }));
      const friendlyDate = parsed.toDateString();
      let advice = weather.condition.toLowerCase().includes("rain")
        ? `It might rain on ${friendlyDate}. I'd recommend indoor seating.`
        : `Weather looks great for ${friendlyDate}! Prefer indoor or outdoor?`;
      
      setAgentMessage(advice);
      speak(advice);
      setStep(2);
    }

    // STEP 2: Seating
    else if (step === 2) {
      const choice = input.includes("outdoor") ? "outdoor" : "indoor";
      setBookingData(prev => ({ ...prev, seatingPreference: choice }));
      const resp = "Excellent. What time?";
      setAgentMessage(resp);
      speak(resp);
      setStep(3);
    }

    // STEP 3: Time
    else if (step === 3) {
      setBookingData(prev => ({ ...prev, bookingTime: message }));
      const resp = "Which cuisine do you prefer?";
      setAgentMessage(resp);
      speak(resp);
      setStep(4);
    }

    // STEP 4: Cuisine
    else if (step === 4) {
      setBookingData(prev => ({ ...prev, cuisinePreference: message }));
      const resp = "Any special requests?";
      setAgentMessage(resp);
      speak(resp);
      setStep(5);
    }

    // STEP 5: Final Confirmation Check
    else if (step === 5) {
      setBookingData(prev => ({ ...prev, specialRequests: message }));
      const resp = "Please check the summary and say yes to confirm!";
      setAgentMessage(resp);
      speak(resp);
      setStep(6);
    }

    // STEP 6: Execute Booking
    else if (step === 6) {
      if (input.includes("yes") || input.includes("confirm")) {
        setIsLoading(true);
        try {
          await createBooking(bookingData);
          speak("Confirmed! We've reserved your table. Thank you!");
          setIsSuccess(true);
          setAssistantActivated(false);
        } catch (e) {
          speak("Sorry, I had trouble saving the booking.");
        }
        setIsLoading(false);
      } else {
        speak("No problem, booking cancelled.");
        handleReset();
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