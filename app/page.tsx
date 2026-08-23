"use client";

import { useState } from "react";

export default function Home() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Login successful");

        // Redirect to the protected WALL-E control page
        window.location.href = "/control";
      } else {
        setMessage(data.message || "Invalid username or password");
      }
    } catch {
      setMessage("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md">

        {/* WALL-E Header */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-4">🤖</div>

          <h1 className="text-4xl font-bold tracking-tight">
            WALL-E
          </h1>

          <p className="text-zinc-400 mt-2">
            Secure Control Gateway
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">

          <h2 className="text-2xl font-semibold mb-2">
            Authentication Required
          </h2>

          <p className="text-zinc-400 text-sm mb-6">
            Enter your credentials to access WALL-E control.
          </p>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Username */}
            <div>
              <label className="block text-sm text-zinc-300 mb-2">
                Username
              </label>

              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full rounded-lg bg-black border border-zinc-700 px-4 py-3 outline-none focus:border-white"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-zinc-300 mb-2">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg bg-black border border-zinc-700 px-4 py-3 outline-none focus:border-white"
                required
              />
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-white text-black font-semibold py-3 hover:bg-zinc-200 transition disabled:opacity-50"
            >
              {loading ? "AUTHENTICATING..." : "ACCESS WALL-E"}
            </button>

          </form>

          {/* Status Message */}
          {message && (
            <div
              className={`mt-5 text-center text-sm ${
                message === "Login successful"
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >
              {message}
            </div>
          )}

        </div>

        {/* Footer */}
        <p className="text-center text-zinc-600 text-xs mt-6">
          WALL-E Secure Control System
        </p>

      </div>
    </main>
  );
}