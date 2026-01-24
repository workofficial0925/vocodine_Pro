// Handles voice interaction using Web Speech APIs
// Speech-to-Text: react-speech-recognition
// Text-to-Speech: browser SpeechSynthesis

import { useEffect, useState } from "react";
import SpeechRecognition, { useSpeechRecognition }  from "react-speech-recognition"

const VoiceAssistant = ({ onUserMessage }) => {
    const [agentMessage, setAgentMessage] = useState("Hello! I can help you book a restaurant table. Just start speaking.");

    const {
        transcript,
        listening,
        resetTranscript,
        browserSupportsSpeechRecognition,
    } = useSpeechRecognition();

    // Speak agent message using browser Text-to-Speech
    const speak = (text) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-US";
        window.speechSynthesis.speak(utterance);
    };

    // Speak greeting on load
    useEffect(() => {
        speak(agentMessage);
    }, []);

    // When user finishes speaking
    useEffect(() => {
        if (transcript) {
            onUserMessage(transcript); // send text to parent
            resetTranscript();
        }
    }, [transcript]);

    if (!browserSupportsSpeechRecognition) {
        return (
            <p>Your browser does not support speech recognition.</p>
        );
    }

    return (
        <div style={{ border: "1px solid #ccc", padding: "16px", borderRadius: "8px" }}>
            <h3>🎙️ Voice Assistant</h3>

            <p>
                <strong>Assistant:</strong> {agentMessage}
            </p>

            <p>
                <strong>Status:</strong> {listening ? "Listening..." : "Not listening"}
            </p>

            <button onClick={() => SpeechRecognition.startListening({ continuous: false })}>
                Start Talking
            </button>

            <button onClick={SpeechRecognition.stopListening}>Stop</button>
        </div>
    );
};

export default VoiceAssistant;