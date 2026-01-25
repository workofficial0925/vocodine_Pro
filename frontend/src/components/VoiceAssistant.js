import React, { useEffect } from "react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";

const VoiceAssistant = ({ onUserMessage }) => {
  const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } =
    useSpeechRecognition();

  useEffect(() => {
    if (!listening && transcript.trim().length > 0) {
      onUserMessage(transcript.trim());
      resetTranscript();
    }
  }, [listening, transcript, onUserMessage, resetTranscript]);

  if (!browserSupportsSpeechRecognition) {
    return <span>Browser doesn't support speech recognition.</span>;
  }

  return (
    <div className="voice-ui">
      <p className="status">{listening ? "Listening..." : "Microphone Off"}</p>
      {!listening && (
        <button 
          className="btn-talk" 
          onClick={() => SpeechRecognition.startListening({ language: "en-IN" })}
        >
          Push to Talk
        </button>
      )}
      {transcript && <p className="preview">"{transcript}"</p>}
    </div>
  );
};

export default VoiceAssistant;