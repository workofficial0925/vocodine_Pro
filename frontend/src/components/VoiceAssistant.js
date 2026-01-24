// Handles voice interaction using Web Speech APIs
// Speech-to-Text: react-speech-recognition
// Text-to-Speech: browser SpeechSynthesis

import React, { useEffect, useState } from "react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

const VoiceAssistant = ({ onUserMessage }) => {
  const [initialUserActivated, setInitialUserActivated] = useState(false);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // Speak text using Text-to-Speech
  const speakText = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  // Once user clicks, speak greeting
  const handleUserActivate = () => {
    setInitialUserActivated(true);
    speakText("Hello! I can help you book a restaurant table. Please speak when you're ready.");
  };

  // Only process transcript after listening stops
  useEffect(() => {
    if (!listening && transcript.trim()) {
      onUserMessage(transcript.trim());
      resetTranscript();
    }
  }, [listening]);

  if (!browserSupportsSpeechRecognition) {
    return <p>Your browser does not support speech recognition.</p>;
  }

  return (
    <div style={{ padding: "16px", border: "1px solid #ccc", borderRadius: "8px" }}>
      <h3>🎙️ Voice Assistant</h3>

      <p>
        <strong>Status:</strong> {listening ? "Listening..." : "Not Listening"}
      </p>

      {!initialUserActivated ? (
        // Must click once before speech is permitted
        <button onClick={handleUserActivate}>
          Click to Start Assistant
        </button>
      ) : (
        <>
          <button
            onClick={() =>
              SpeechRecognition.startListening({
                continuous: false,
                language: "en-IN",
              })
            }
          >
            Start Talking
          </button>

          <button onClick={SpeechRecognition.stopListening}>
            Stop
          </button>
        </>
      )}
    </div>
  );
};

export default VoiceAssistant;
