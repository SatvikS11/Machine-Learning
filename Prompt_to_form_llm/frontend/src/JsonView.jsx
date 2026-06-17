import React from "react";

export default function JsonView({ schema, dark }) {
  return (
    <div className={`rounded-xl border shadow-sm p-5 overflow-auto max-h-[70vh] ${dark ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"}`}>
      <h2 className={`text-xs font-semibold mb-3 uppercase tracking-wide ${dark ? "text-gray-400" : "text-slate-400"}`}>
        AI Output (JSON Schema)
      </h2>
      <pre className={`text-sm rounded-lg p-4 whitespace-pre-wrap font-mono ${dark ? "bg-gray-900 text-green-400" : "bg-slate-50 text-slate-700"}`}>
        {JSON.stringify(schema, null, 2)}
      </pre>
    </div>
  );
}
