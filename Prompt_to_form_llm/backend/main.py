from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv
import json
import os
import sqlite3
from datetime import datetime

load_dotenv()

app = FastAPI()

# SQLite setup
def get_db():
    conn = sqlite3.connect("forms.db")
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute("""CREATE TABLE IF NOT EXISTS saved_forms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        prompt TEXT,
        schema TEXT,
        form_data TEXT,
        created_at TEXT
    )""")
    conn.commit()
    conn.close()

init_db()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1",
)

SYSTEM_PROMPT = """You are a UI form generator. Given a user's description, return ONLY valid JSON describing the form. No explanation, no markdown, just JSON.

Schema:
{
  "title": "string",
  "fields": [
    {
      "name": "camelCase field name",
      "label": "Display Label",
      "type": "text | email | number | date | dropdown | textarea",
      "required": true/false,
      "options": ["only for dropdown type"]
    }
  ]
}

Rules:
- Use appropriate field types based on context (email for emails, number for amounts, dropdown for selections with finite choices)
- Mark fields as required when they seem essential
- For dropdowns, always include an "options" array
- Return 4-8 fields unless the user specifies otherwise
- If a field should only appear based on another field's value, add: "dependsOn": { "field": "camelCaseFieldName", "value": "expected value" }"""


class PromptRequest(BaseModel):
    prompt: str

class SaveFormRequest(BaseModel):
    prompt: str
    form_schema: dict
    form_data: dict = {}


FALLBACK_RESPONSE = {
    "title": "Sample Form",
    "fields": [
        {"name": "fullName", "label": "Full Name", "type": "text", "required": True},
        {"name": "email", "label": "Email", "type": "email", "required": True},
        {"name": "phone", "label": "Phone Number", "type": "text", "required": False},
    ],
}


@app.post("/generate-form")
async def generate_form(req: PromptRequest):
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": req.prompt},
            ],
            temperature=0.3,
        )
        content = response.choices[0].message.content.strip()
        # Strip markdown code fences if present
        if content.startswith("```"):
            content = content.split("\n", 1)[1].rsplit("```", 1)[0].strip()
        form_schema = json.loads(content)
        return {"success": True, "schema": form_schema}
    except json.JSONDecodeError:
        return {"success": False, "schema": FALLBACK_RESPONSE, "error": "LLM returned invalid JSON, showing fallback"}
    except Exception as e:
        return {"success": False, "schema": FALLBACK_RESPONSE, "error": str(e)}


@app.post("/save-form")
async def save_form(req: SaveFormRequest):
    conn = get_db()
    conn.execute(
        "INSERT INTO saved_forms (title, prompt, schema, form_data, created_at) VALUES (?, ?, ?, ?, ?)",
        (req.form_schema.get("title", "Untitled"), req.prompt, json.dumps(req.form_schema), json.dumps(req.form_data), datetime.now().isoformat())
    )
    conn.commit()
    conn.close()
    return {"success": True}


@app.get("/forms")
async def list_forms():
    conn = get_db()
    rows = conn.execute("SELECT id, title, prompt, schema, form_data, created_at FROM saved_forms ORDER BY created_at DESC").fetchall()
    conn.close()
    return [{"id": r["id"], "title": r["title"], "prompt": r["prompt"], "schema": json.loads(r["schema"]), "form_data": json.loads(r["form_data"] or "{}"), "created_at": r["created_at"]} for r in rows]
