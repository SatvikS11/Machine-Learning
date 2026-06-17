import React, { useState, useEffect } from "react";

function FieldInput({ field, dark, onChange, value, readOnly }) {
  const cls = `w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 ${dark ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-slate-300 text-slate-700"} ${readOnly ? "opacity-75 cursor-not-allowed" : ""}`;

  if (field.type === "dropdown") {
    return (
      <select className={cls} value={value} onChange={(e) => onChange(e.target.value)} disabled={readOnly}>
        <option value="">Select {field.label}</option>
        {(field.options || []).map((opt) => {
          const label = typeof opt === "object" ? opt.label : opt;
          const val = typeof opt === "object" ? opt.value : opt;
          return <option key={val} value={val}>{label}</option>;
        })}
      </select>
    );
  }
  if (field.type === "textarea") {
    return (
      <textarea placeholder={field.label} value={value} className={`${cls} resize-none h-20`} onChange={(e) => onChange(e.target.value)} readOnly={readOnly} />
    );
  }
  return (
    <input type={field.type || "text"} placeholder={field.label} value={value} className={cls} onChange={(e) => onChange(e.target.value)} readOnly={readOnly} />
  );
}

export default function FormRenderer({ schema, dark, onSave, initialData, readOnly }) {
  const [submitted, setSubmitted] = useState(false);
  const [formValues, setFormValues] = useState(initialData || {});

  useEffect(() => {
    setFormValues(initialData || {});
    setSubmitted(false);
  }, [initialData]);

  const handleChange = (name, value) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const isVisible = (field) => {
    if (!field.dependsOn) return true;
    return formValues[field.dependsOn.field] === field.dependsOn.value;
  };

  const handleSubmit = () => {
    setSubmitted(true);
    if (onSave) onSave(formValues);
  };

  return (
    <div className={`rounded-xl border shadow-sm p-5 ${readOnly ? "" : "max-h-[70vh] overflow-auto"} ${dark ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"}`}>
      <h2 className={`text-xs font-semibold mb-3 uppercase tracking-wide ${dark ? "text-gray-400" : "text-slate-400"}`}>
        Rendered Form
      </h2>
      <div className={`rounded-lg p-4 border ${dark ? "bg-gray-750 border-gray-700" : "bg-slate-50 border-slate-100"}`}>
        <h3 className={`text-lg font-bold mb-4 ${dark ? "text-white" : "text-slate-800"}`}>
          {schema.title || "Generated Form"}
        </h3>
        <div className="space-y-4">
          {(schema.fields || []).filter(isVisible).map((field) => (
            <div key={field.name}>
              <label className={`block text-sm font-medium mb-1 ${dark ? "text-gray-300" : "text-slate-600"}`}>
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
              <FieldInput field={field} dark={dark} value={formValues[field.name] || ""} onChange={(val) => handleChange(field.name, val)} readOnly={readOnly} />
            </div>
          ))}
        </div>
        {!readOnly && (
          <button
            onClick={handleSubmit}
            className="mt-5 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            Submit
          </button>
        )}
        {submitted && (
          <p className="mt-2 text-green-500 text-sm text-center">
            ✓ Form submitted & saved successfully
          </p>
        )}
      </div>
    </div>
  );
}
