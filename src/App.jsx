import { useState, useRef } from "react";
import axios from "axios";

function App() {
  const [audioFile, setAudioFile] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const audioRef = useRef();

  const handleFileChange = (e) => setAudioFile(e.target.files[0]);

  const handleUpload = async () => {
  if (!audioFile) return alert("Select an audio file first!");

  const fd = new FormData();
  fd.append("file", audioFile);

  setLoading(true);

  try {
    const res = await axios.post("http://localhost:4000/transcribe", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    // 🔥 FIXED: backend returns message, not text
    setTranscript(res.data.message);
  } catch (err) {
    console.error("Upload error:", err);
    alert("Error uploading recording");
  } finally {
    setLoading(false);
  }
};


  const handleRecord = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const file = new File([blob], "recording.webm", { type: "audio/webm" });

        setAudioFile(file);
        audioRef.current.src = URL.createObjectURL(blob);
      };

      recorder.start();
      setTimeout(() => recorder.stop(), 5000);
    } catch (err) {
      console.error(err);
      alert("Microphone access denied or error!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-200 to-purple-200 flex flex-col items-center justify-center p-6">
      <h1 className="text-5xl font-bold mb-8 text-purple-800 animate-bounce">
        🎤 Speech-to-Text
      </h1>

      <div className="flex gap-4 mb-6">
        <input
          type="file"
          accept="audio/*,video/*"
          onChange={handleFileChange}
          className="p-2 rounded border"
        />

        <button
          onClick={handleRecord}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
        >
          Record
        </button>

        <button
          onClick={handleUpload}
          disabled={loading}
          className={`${
            loading ? "bg-gray-400" : "bg-purple-600 hover:bg-purple-700"
          } text-white px-4 py-2 rounded transition`}
        >
          {loading ? "Transcribing..." : "Upload & Transcribe"}
        </button>
      </div>

      <audio ref={audioRef} controls className="mb-4" />

      <div className="w-full max-w-xl bg-white p-6 rounded shadow-lg animate-fade-in">
        <h2 className="font-semibold text-xl mb-2">Transcript:</h2>
        <p className="whitespace-pre-wrap">{transcript}</p>
      </div>
    </div>
  );
}

export default App;
