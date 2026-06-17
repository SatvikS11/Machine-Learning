import React, { useState, useEffect } from "react";
import FormRenderer from "./FormRenderer";
import JsonView from "./JsonView";
import LandingPage from "./LandingPage";

export default function App() {
  const [page, setPage] = useState("landing");
  const [prompt, setPrompt] = useState("");
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dark, setDark] = useState(false);
  const [savedForms, setSavedForms] = useState([]);
  const [formData, setFormData] = useState({});
  const [showSaved, setShowSaved] = useState(false);
  const [readOnly, setReadOnly] = useState(false);

  useEffect(() => { fetchSavedForms(); }, []);

  const fetchSavedForms = async () => {
    try {
      const res = await fetch("http://localhost:8000/forms");
      setSavedForms(await res.json());
    } catch (e) {}
  };

  const handleSave = async (values) => {
    try {
      const res = await fetch("http://localhost:8000/save-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, form_schema: schema, form_data: values }),
      });
      if (res.ok) {
        const formsRes = await fetch("http://localhost:8000/forms");
        const forms = await formsRes.json();
        setSavedForms(forms);
      }
    } catch (e) {}
  };

  const loadForm = (form) => {
    setSchema(form.schema);
    setFormData(form.form_data || {});
    setShowSaved(false);
    setPage("viewForm");
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    setReadOnly(false);
    setFormData({});
    try {
      const res = await fetch("http://localhost:8000/generate-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setSchema(data.schema);
      if (!data.success) setError(data.error);
    } catch (e) {
      setError("Failed to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  const examplePrompts = [
    "Create a customer registration form with name, email, phone, and address",
    "Create a loan application form with applicant name, income, employer, and loan amount",
    "Create an employee onboarding form with name, department, role, and start date",
  ];

  if (page === "landing") {
    return <LandingPage onStart={() => setPage("generator")} dark={dark} setDark={setDark} />;
  }

  if (page === "viewForm") {
    return (
      <div className={`min-h-screen p-6 transition-colors ${dark ? "bg-neutral-900" : "bg-gray-200"}`}>
        <button
          onClick={() => { setPage("generator"); setSchema(null); setFormData({}); }}
          className={`fixed top-4 left-4 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${dark ? "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}
        >
          ← Back
        </button>
        <button
          onClick={() => setDark(!dark)}
          className={`fixed top-4 right-4 p-2 rounded-full border transition-colors ${dark ? "bg-gray-800 border-gray-700 text-yellow-400 hover:bg-gray-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}
        >
          {dark ? "☀️" : "🌙"}
        </button>
        <div className="max-w-2xl mx-auto mt-12">
          <FormRenderer schema={schema} dark={dark} initialData={formData} readOnly={true} />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-6 transition-colors ${dark ? "bg-neutral-900" : "bg-gray-200"}`}>
      {/* Home & Back Buttons */}
      <div className="fixed top-4 left-4 flex gap-2">
        <button
          onClick={() => { setPage("landing"); setSchema(null); setPrompt(""); setFormData({}); }}
          className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${dark ? "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}
        >
          🏠
        </button>
        {schema && (
          <button
            onClick={() => { setSchema(null); setFormData({}); setReadOnly(false); }}
            className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${dark ? "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}
          >
            ← Back
          </button>
        )}
      </div>

      {/* Theme Toggle */}
      <button
        onClick={() => setDark(!dark)}
        className={`fixed top-4 right-4 p-2 rounded-full border transition-colors ${dark ? "bg-gray-800 border-gray-700 text-yellow-400 hover:bg-gray-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}
      >
        {dark ? "☀️" : "🌙"}
      </button>

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className={`text-4xl font-bold mb-2 ${dark ? "text-white" : "text-slate-900"}`}>
          Prompt Your Form Away
        </h1>
        <p className={`text-2xl font-bold mb-2 ${dark ? "text-gray-400" : "text-slate-500"}`}>
          Describe A Form As Per Your Needs, And Have AI Generate it instantly!
        </p>
      </div>

      {/* Prompt Input */}
      <div className="max-w-4xl mx-auto mb-4">
        <div className={`flex gap-3 shadow-lg rounded-xl overflow-hidden border ${dark ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"}`}>
          <input
            className={`flex-1 px-5 py-4 focus:outline-none ${dark ? "bg-gray-800 text-white placeholder-gray-500" : "bg-white text-slate-700 placeholder-slate-400"}`}
            placeholder="Describe a form... e.g. 'Create a loan application form with name, income, and employer'"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          />
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
      </div>

      {/* Example Prompts */}
      {!schema && (
        <div className="max-w-4xl mx-auto mb-6">
          <p className={`text-base mb-2 ${dark ? "text-gray-500" : "text-slate-400"}`}>Try An Example:</p>
          <div className="flex flex-wrap gap-2">
            {examplePrompts.map((ep, i) => (
              <button
                key={i}
                onClick={() => setPrompt(ep)}
                className={`text-sm px-3 py-1.5 border rounded-full transition-colors ${dark ? "bg-gray-800 border-gray-700 text-gray-400 hover:border-indigo-500 hover:text-indigo-400" : "bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600"}`}
              >
                {ep}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="text-amber-600 text-center text-sm mb-4">{error}</p>
      )}

      {/* Saved Forms Toggle */}
      <div className="max-w-4xl mx-auto flex gap-3 mb-4">
        <button onClick={() => setShowSaved(!showSaved)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${dark ? "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
          Saved Forms ({savedForms.length})
        </button>
      </div>

      {/* Saved Forms Panel */}
      {showSaved && (
        <div className={`max-w-4xl mx-auto mb-6 rounded-xl border p-4 ${dark ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"}`}>
          <h3 className={`text-sm font-semibold mb-3 ${dark ? "text-gray-300" : "text-slate-700"}`}>Saved Forms</h3>
          {savedForms.length === 0 ? (
            <p className={`text-sm ${dark ? "text-gray-500" : "text-slate-400"}`}>No saved forms yet.</p>
          ) : (
            <div className="space-y-2">
              {savedForms.map((form) => (
                <button key={form.id} onClick={() => loadForm(form)} className={`w-full text-left p-3 rounded-lg border transition-colors ${dark ? "bg-gray-750 border-gray-700 hover:bg-gray-700" : "bg-slate-50 border-slate-100 hover:bg-slate-100"}`}>
                  <span className={`text-sm font-medium ${dark ? "text-white" : "text-slate-800"}`}>{form.title}</span>
                  <span className={`block text-xs mt-1 ${dark ? "text-gray-500" : "text-slate-400"}`}>{form.prompt}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Split View */}
      {schema && (
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <JsonView schema={schema} dark={dark} />
          <FormRenderer schema={schema} dark={dark} onSave={handleSave} initialData={formData} readOnly={readOnly} />
        </div>
      )}
    </div>
  );
}
