# Prompt-to-Form LLM

A small proof-of-concept app that turns a natural-language prompt into a rendered form using an LLM.

## What It Does

- Accepts a plain-English prompt in the frontend
- Sends the prompt to a FastAPI backend
- Calls Groq's OpenAI-compatible API to generate a JSON form schema
- Renders the returned schema as a live form in React
- Saves submitted forms and their data into SQLite
- Lets users reopen saved forms in read-only mode

## Tech Stack

- Backend: Python, FastAPI, SQLite
- Frontend: React, Tailwind CSS
- LLM API: Groq using the OpenAI SDK

## Project Structure

```text
POC_demo/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   └── forms.db
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.jsx
│       ├── FormRenderer.jsx
│       ├── JsonView.jsx
│       ├── LandingPage.jsx
│       ├── index.css
│       └── index.js
├── APPROACH.md
└── PROJECT_EXPLANATION.md
```

## Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- A Groq API key

## Environment Setup

Create `backend/.env` from `backend/.env.example`:

```env
GROQ_API_KEY=your_groq_api_key_here
```

## Backend Setup

Run these commands from the project root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Start the backend:

```bash
cd backend
source .venv/bin/activate
uvicorn main:app --reload
```

Important:

- Run the backend from inside `backend/`
- `main.py` uses relative paths for `.env` and `forms.db`

The backend will run at `http://localhost:8000`.

## Frontend Setup

From the project root:

```bash
cd frontend
npm install
npm start
```

The frontend will run at `http://localhost:3000`.

## How to Use

1. Open the frontend in the browser
2. Type a prompt such as:

```text
Create a customer registration form with name, email, phone, and address
```

3. Click `Generate`
4. Review the JSON schema and rendered form
5. Fill the form and submit it
6. Reopen saved forms from the saved forms panel

## API Endpoints

- `POST /generate-form` generates a form schema from a prompt
- `POST /save-form` saves the schema and form data
- `GET /forms` returns previously saved forms

## Notes

- The frontend currently calls the backend at `http://localhost:8000`
- If the LLM returns invalid JSON or the API call fails, the backend returns a fallback sample form
- `forms.db` is optional for GitHub if you do not want to publish sample saved data

## Recommended Files For GitHub

Keep:

- source code
- `backend/.env.example`
- docs

Do not commit:

- `backend/.env`
- `frontend/node_modules/`
- `frontend/build/`
- `backend/__pycache__/`

