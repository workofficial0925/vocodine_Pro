import React, { useState, useEffect } from "react";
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
  for (const word of words) if (numberMap[word]) return numberMap[word];
  return null;
};

const normalizeTime = (text) => {
  const match = text.match(/(\d+)(?::(\d+))?\s*(am|pm)?/i);
  if (!match) return text;
  let hour = match[1];
  let minutes = match[2] || "00";
  let ampm = match[3] ? match[3].toUpperCase() : "";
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
  const initialData = { numberOfGuests: 0, bookingDate: null, bookingTime: "", customerEmail: "", cuisinePreference: "", specialRequests: "", seatingPreference: "" };
  const [step, setStep] = useState(null);
  const [assistantActivated, setAssistantActivated] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [agentMessage, setAgentMessage] = useState("");
  const [bookingData, setBookingData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [emailInput, setEmailInput] = useState("");

  const handleReset = () => {
    setBookingData(initialData);
    setAssistantActivated(false);
    setIsSuccess(false);
    setStep(null);
    setEmailInput("");
    window.speechSynthesis.cancel();
  };

  const handleActivateAssistant = () => {
    setAssistantActivated(true);
    const welcome = "Welcome to VocoDine! I'm your digital assistant. How can I help you today?";
    setAgentMessage(welcome);
    setStep(-1);
    setTimeout(() => speak(welcome), 300);
  };

  const handleUserMessage = async (message) => {
    if (!message.trim()) return;
    const input = message.toLowerCase();

    // INTENT
    if (step === -1) {
      if (input.includes("book") || input.includes("reservation") || input.includes("table")) {
        const r = "I'd be happy to help you with a reservation! First, how many guests will be joining us?";
        setAgentMessage(r); speak(r); setStep(0);
      } else {
        const r = "I am a booking specialist for VocoDine. Would you like to reserve a table?";
        setAgentMessage(r); speak(r);
      }
    } 
    // GUESTS
    else if (step === 0) {
      const count = textToNumber(input);
      if (!count) { speak("I'm sorry, I didn't quite catch that. How many guests for the booking?"); return; }
      setBookingData(prev => ({ ...prev, numberOfGuests: count }));
      const r = `Got it, ${count} guests. And for what date should I book the table?`;
      setAgentMessage(r); speak(r); setStep(1);
    }
    // DATE & AVAILABILITY
    else if (step === 1) {
      const parsed = parseDate(input);
      if (!parsed) { speak("I'm sorry, I didn't recognize that date. What date was that?"); return; }
      const dateStr = parsed.toISOString().split("T")[0];
      setIsLoading(true);
      try {
        const [weather, slots] = await Promise.all([getWeatherForDate(dateStr), getAvailableSlots(dateStr)]);
        setIsLoading(false);
        if (slots.length === 0) {
          const m = "I've checked our calendar, and we are fully booked for that day. Could we try another date?";
          setAgentMessage(m); speak(m); return;
        }
        setAvailableSlots(slots);
        setBookingData(prev => ({ ...prev, bookingDate: parsed }));
        const friendlyDate = parsed.toDateString();
        let advice = weather.condition.toLowerCase().includes("rain") 
          ? `It might rain on ${friendlyDate}. I'd recommend indoor seating. Would you prefer indoor or outdoor?` 
          : `Weather looks great for ${friendlyDate}! Would you prefer indoor or outdoor seating?`;
        setAgentMessage(advice); speak(advice); setStep(2);
      } catch (e) { setIsLoading(false); speak("I had trouble checking our schedule. Could you repeat the date?"); }
    }
    // SEATING
    else if (step === 2) {
      const choice = input.includes("outdoor") ? "outdoor" : "indoor";
      setBookingData(prev => ({ ...prev, seatingPreference: choice }));
      const msg = `Excellent. We have the following times available: ${availableSlots.join(", ")}. What time works best for you?`;
      setAgentMessage(msg); speak(msg); setStep(3);
    }
    // TIME
    else if (step === 3) {
      const norm = normalizeTime(input);
      if (!availableSlots.includes(norm)) { 
        const m = `I'm sorry, ${norm} is not available. Please choose from: ${availableSlots.join(", ")}`;
        setAgentMessage(m); speak(m); return; 
      }
      setBookingData(prev => ({ ...prev, bookingTime: norm }));
      const r = "Perfect. Which cuisine do you usually prefer for your meals?";
      setAgentMessage(r); speak(r); setStep(4);
    }
    // CUISINE & EMAIL
    else if (step === 4) {
      setBookingData(prev => ({ ...prev, cuisinePreference: message }));
      const r = "Almost done! Please type your email address below if you'd like a confirmation receipt, or simply click skip.";
      setAgentMessage(r); speak(r); setStep(5);
    }
    // EMAIL
    else if (step === 5) {
      const isSkip = input === "skip";
      setBookingData(prev => ({ ...prev, customerEmail: isSkip ? "" : message }));
      const r = "Understood. Are there any special requests or dietary requirements we should know about?";
      setAgentMessage(r); speak(r); setStep(6);
    }
    // SPECIAL REQUESTS
    else if (step === 6) {
      setBookingData(prev => ({ ...prev, specialRequests: message }));
      const r = "Excellent. Please take a moment to review your booking summary. If everything is correct, please say yes to confirm!";
      setAgentMessage(r); speak(r); setStep(7);
    }
    // CONFIRM
    else if (step === 7) {
      if (input.includes("yes") || input.includes("confirm")) {
        setIsLoading(true);
        try {
          await createBooking(bookingData);
          speak("Great news! Your reservation at VocoDine is confirmed. We look forward to seeing you!");
          setIsSuccess(true); setAssistantActivated(false);
        } catch (e) { 
          const err = e.response?.data?.message || "I'm sorry, I had trouble saving your booking.";
          setAgentMessage(err); speak(err); 
        }
        setIsLoading(false);
      } else { speak("No problem, I've cancelled the reservation."); handleReset(); }
    }
  };

  return (
    <div className="app-container">
      <h1>VocoDine</h1>
      {!assistantActivated && !isSuccess ? (
        <button onClick={handleActivateAssistant} className="btn-primary">Start New Booking</button>
      ) : isSuccess ? (
        <div className="assistant-card success" style={{ borderTop: "5px solid #2ecc71", padding: "40px", textAlign: "center" }}>
          <h2>✓ Booking Confirmed!</h2>
          <p>We've sent the details to your email.</p>
          <button onClick={handleReset} className="btn-primary" style={{ marginTop: "20px" }}>Return Home</button>
        </div>
      ) : (
        <div className="assistant-card">
          <AgentBubble message={agentMessage} />
          
          {step === 5 && (
            <div className="email-input-container" style={{ margin: "20px 0", background: "#f9f9f9", padding: "15px", borderRadius: "8px" }}>
              <input 
                type="email" placeholder="Enter your email address" value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)} 
                style={{ width: "100%", padding: "12px", borderRadius: "5px", border: "1px solid #ccc", marginBottom: "10px" }}
              />
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => handleUserMessage(emailInput)} className="btn-primary" style={{ flex: 1 }} disabled={!emailInput.includes("@")}>Send Confirmation</button>
                <button onClick={() => handleUserMessage("skip")} className="btn-reset" style={{ flex: 1 }}>Skip Email</button>
              </div>
            </div>
          )}

          {isLoading ? <LoadingIndicator /> : (
            <>
              {step !== 5 && <VoiceAssistant onUserMessage={handleUserMessage} />}
              {step === 7 && <BookingSummary data={bookingData} />}
            </>
          )}
          <button onClick={handleReset} className="btn-reset" style={{ marginTop: "15px", opacity: 0.6 }}>Cancel Booking</button>
        </div>
      )}
    </div>
  );
}

export default Home;