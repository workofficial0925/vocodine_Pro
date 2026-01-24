import './App.css';
import VoiceAssistant from './components/VoiceAssistant';

function App() {

  const handleUserMessage = (message) => {
    console.log("User said:", message);
  }

  return (
    <div style={{ padding: "24px" }}>
      <h1>Restaurant Booking Voice Agent</h1>
      <VoiceAssistant onUserMessage={handleUserMessage} />
    </div>
  );
}

export default App;
