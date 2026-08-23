"use client";

import { useEffect, useRef, useState } from "react";

export default function ControlPage() {
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [status, setStatus] = useState("");

  const recognitionRef = useRef<any>(null);
  const voiceEnabledRef = useRef(false);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).webkitSpeechRecognition ||
      (window as any).SpeechRecognition;

    if (!SpeechRecognition) {
      console.log("Speech recognition is not supported.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = async (event: any) => {
      const transcript =
        event.results[event.results.length - 1][0].transcript.trim();

      console.log("Recognized:", transcript);

      try {
        const response = await fetch("/voice_input", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: transcript,
          }),
        });

        const data = await response.json();

        console.log("Server response:", data);
      } catch (error) {
        console.error("Voice request failed:", error);
      }
    };

    recognition.onend = () => {
      if (voiceEnabledRef.current) {
        try {
          recognition.start();
        } catch {
          // Ignore repeated-start errors.
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      voiceEnabledRef.current = false;

      try {
        recognition.stop();
      } catch {
        // Ignore cleanup errors.
      }
    };
  }, []);

  async function toggleVoice() {
    try {
      const response = await fetch("/toggle_voice", {
        method: "POST",
      });

      const data = await response.json();

      const enabled = Boolean(data.voice_enabled);

      setVoiceEnabled(enabled);
      voiceEnabledRef.current = enabled;

      if (enabled) {
        try {
          recognitionRef.current?.start();
        } catch {
          // Already running.
        }
      } else {
        try {
          recognitionRef.current?.stop();
        } catch {
          // Already stopped.
        }
      }
    } catch (error) {
      console.error("Voice toggle failed:", error);
      setStatus("Voice control unavailable");
    }
  }

  async function setMode(mode: "manual" | "auto") {
    try {
      await fetch("/set_mode", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mode }),
      });

      setStatus(`Mode: ${mode}`);
    } catch (error) {
      console.error("Mode request failed:", error);
      setStatus("Mode command failed");
    }
  }

  async function setVoice(voice: string) {
    try {
      await fetch("/set_voice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ voice }),
      });

      setStatus(`Voice: ${voice}`);
    } catch (error) {
      console.error("Voice selection failed:", error);
      setStatus("Voice selection failed");
    }
  }

  async function sendCommand(command: string) {
    try {
      const response = await fetch("/command", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ command }),
      });

      const data = await response.json();

      console.log("Command response:", data);

      setStatus(`Command: ${command}`);
    } catch (error) {
      console.error("Command failed:", error);
      setStatus("Command failed");
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex justify-center items-center p-6">
      <div className="w-[460px] max-w-full p-7 rounded-[20px] bg-white/[0.08] backdrop-blur-[18px] shadow-2xl">

        <h2 className="text-2xl font-bold mb-6">
          Robot Control System
        </h2>

        <div className="mb-5">
          <button
            onClick={toggleVoice}
            className="w-full p-3 rounded-xl font-medium transition hover:scale-105"
            style={{
              background: voiceEnabled ? "red" : "green",
            }}
          >
            Voice: {voiceEnabled ? "ON" : "OFF"}
          </button>
        </div>

        <div className="mb-5">
          <button
            onClick={() => setMode("manual")}
            className="w-full p-3 rounded-xl bg-gray-200 text-black font-medium mt-2 hover:bg-gray-300 hover:scale-105 transition"
          >
            Manual Mode
          </button>

          <button
            onClick={() => setMode("auto")}
            className="w-full p-3 rounded-xl bg-gray-200 text-black font-medium mt-2 hover:bg-gray-300 hover:scale-105 transition"
          >
            Auto Mode
          </button>
        </div>

        <div className="mb-5">
          <select
            id="voiceSelect"
            onChange={(e) => setVoice(e.target.value)}
            className="w-full p-2 rounded-lg text-black"
            defaultValue="robotic"
          >
            <option value="robotic">Robotic</option>
            <option value="mature">Mature</option>
            <option value="soft_formal">Soft Formal</option>
            <option value="romantic">Romantic</option>
            <option value="angry">Angry</option>
            <option value="sleepy">Sleepy</option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4">

          <div />

          <button
            onClick={() => sendCommand("forward")}
            className="h-[60px] rounded-xl bg-gray-200 text-black hover:bg-gray-300 hover:scale-105 transition"
          >
            Forward
          </button>

          <div />

          <button
            onClick={() => sendCommand("left")}
            className="h-[60px] rounded-xl bg-gray-200 text-black hover:bg-gray-300 hover:scale-105 transition"
          >
            Left
          </button>

          <button
            onClick={() => sendCommand("stop")}
            className="h-[60px] rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 hover:scale-105 transition"
          >
            STOP
          </button>

          <button
            onClick={() => sendCommand("right")}
            className="h-[60px] rounded-xl bg-gray-200 text-black hover:bg-gray-300 hover:scale-105 transition"
          >
            Right
          </button>

          <div />

          <button
            onClick={() => sendCommand("backward")}
            className="h-[60px] rounded-xl bg-gray-200 text-black hover:bg-gray-300 hover:scale-105 transition"
          >
            Backward
          </button>

          <div />

        </div>

        <div className="grid grid-cols-3 gap-3 mt-5">

          <button
            onClick={() => sendCommand("left_hand")}
            className="h-[50px] rounded-xl bg-gray-200 text-black hover:bg-gray-300 hover:scale-105 transition"
          >
            Left Hand
          </button>

          <button
            onClick={() => sendCommand("both_hand")}
            className="h-[50px] rounded-xl bg-gray-200 text-black hover:bg-gray-300 hover:scale-105 transition"
          >
            Both Hands
          </button>

          <button
            onClick={() => sendCommand("right_hand")}
            className="h-[50px] rounded-xl bg-gray-200 text-black hover:bg-gray-300 hover:scale-105 transition"
          >
            Right Hand
          </button>

        </div>

        {status && (
          <div className="mt-5 text-center text-sm text-gray-400">
            {status}
          </div>
        )}

      </div>
    </main>
  );
}