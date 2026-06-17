import React, { useState, useEffect } from "react";

export default function LandingPage({ onStart, dark, setDark }) {
  const words = "Describe a form in plain English and let AI generate it instantly.".split(" ");
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (visibleCount < words.length) {
      const timer = setTimeout(() => setVisibleCount(visibleCount + 1), 160);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => setVisibleCount(0), 1500);
      return () => clearTimeout(timer);
    }
  }, [visibleCount, words.length]);

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-6 transition-colors ${dark ? "bg-neutral-900" : "bg-gray-200"}`}>
      <button
        onClick={() => setDark(!dark)}
        className={`fixed top-4 right-4 p-2 rounded-full border transition-colors ${dark ? "bg-gray-800 border-gray-700 text-yellow-400 hover:bg-gray-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}
      >
        {dark ? "☀️" : "🌙"}
      </button>

      <h1 className={`text-5xl font-bold mb-4 ${dark ? "text-white" : "text-slate-900"}`}>
        Prompt Your Form Away
      </h1>
      <p className={`text-xl mb-8 text-center max-w-2xl h-16 ${dark ? "text-gray-400" : "text-slate-500"}`}>
        {words.slice(0, visibleCount).join(" ")}
      </p>
      <button
        onClick={onStart}
        className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-medium rounded-xl transition-colors shadow-lg"
      >
        Get Started →
      </button>

      {/* How it works */}
      <div className={`mt-16 max-w-4xl w-full grid grid-cols-1 md:grid-cols-3 gap-6`}>
        <div className={`p-5 rounded-xl border text-center ${dark ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"}`}>
          <p className="text-3xl mb-2">✍️</p>
          <h3 className={`font-semibold mb-1 ${dark ? "text-white" : "text-slate-800"}`}>Describe</h3>
          <p className={`text-sm ${dark ? "text-gray-400" : "text-slate-500"}`}>Type what form you need - provide some details for fields, types, anything.</p>
        </div>
        <div className={`p-5 rounded-xl border text-center ${dark ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"}`}>
          <p className="text-3xl mb-2">🤖</p>
          <h3 className={`font-semibold mb-1 ${dark ? "text-white" : "text-slate-800"}`}>Generate</h3>
          <p className={`text-sm ${dark ? "text-gray-400" : "text-slate-500"}`}>AI interprets the description entered and creates a structured form schema instantly.</p>
        </div>
        <div className={`p-5 rounded-xl border text-center ${dark ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"}`}>
          <p className="text-3xl mb-2">🎨</p>
          <h3 className={`font-semibold mb-1 ${dark ? "text-white" : "text-slate-800"}`}>Preview & Save</h3>
          <p className={`text-sm ${dark ? "text-gray-400" : "text-slate-500"}`}>See the live rendered form, refine your prompt, and save forms for later.</p>
        </div>
      </div>
    </div>
  );
}
