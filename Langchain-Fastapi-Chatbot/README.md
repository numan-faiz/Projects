# Nova Chat

Full-stack AI chatbot with conversational memory using LangChain + Groq, FastAPI, MySQL, and Next.js.

## Architecture

- **Backend**: FastAPI (Python) with SQLAlchemy ORM, JWT auth, and LangChain Groq LLM integration.
- **Frontend**: Next.js 14 (App Router) with TypeScript and Tailwind CSS.
- **Database**: MySQL (`noman`), running locally via Laragon on port 3306.
- **Memory**: Conversation history is stored in the database — no in-memory stores. Survives server restarts.

## Prerequisites

- Python 3.12+ and `pip`
- Node.js 24+ and `npm`
- Laragon with MySQL running on port 3306
- A Groq API key (get one at https://console.groq.com)

## Database Setup (Laragon)

1. Open Laragon and make sure MySQL is running.
2. Open phpMyAdmin (or any MySQL client) and run:

```sql
CREATE DATABASE noman;
```

The backend auto-creates tables on startup (users, chats, messages), so you only need the database itself.

## Backend Setup

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and fill in the environment file
copy .env.example .env
```

Edit `backend/.env` and set:
- `GROQ_API_KEY` — your Groq API key
- `SECRET_KEY` — a random secret string for JWT signing
- Other defaults (DATABASE_URL, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES) should work out of the box.

**Run the backend:**

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Tables are created automatically on first startup.

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the dev server
npm run dev
```

The frontend will be available at `http://localhost:3000`.

## Usage

1. Open `http://localhost:3000` in your browser.
2. Click "Register" or "Sign in" with existing credentials.
3. After logging in, you'll see the chat interface:
   - **Sidebar (left)**: Create new chats, switch between past conversations, delete chats.
   - **Main panel**: Send messages and see the AI's replies.
4. The AI remembers the full conversation history for each chat — even after server restarts.
5. Chat titles are auto-generated from your first message.

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/register | No | Create a new user |
| POST | /auth/login | No | Login, get JWT token |
| POST | /chats | Yes | Create a new chat |
| GET | /chats | Yes | List user's chats |
| GET | /chats/{id}/messages | Yes | Get chat messages |
| POST | /chats/{id}/messages | Yes | Send message, get AI reply |
| DELETE | /chats/{id} | Yes | Delete a chat |

## Project Structure

```
memory_chatbot/
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── main.py          # FastAPI app, CORS, startup
│       ├── database.py      # SQLAlchemy engine + session
│       ├── models.py        # User, Chat, Message models
│       ├── schemas.py       # Pydantic v2 request/response schemas
│       ├── security.py      # JWT + bcrypt password hashing
│       ├── deps.py          # get_current_user dependency
│       ├── llm.py           # LangChain Groq chain + generate_reply
│       └── routers/
│           ├── auth.py      # /auth endpoints
│           └── chat.py      # /chats endpoints
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── app/
│   │   ├── layout.tsx       # Root layout with AuthProvider
│   │   ├── globals.css      # Tailwind + dark theme styles
│   │   ├── page.tsx         # Redirect based on auth state
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── chat/page.tsx    # Main chat interface
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── ChatWindow.tsx
│   │   ├── MessageBubble.tsx
│   │   └── ChatInput.tsx
│   └── lib/
│       ├── api.ts           # API client with auth headers
│       └── auth-context.tsx  # React auth context
└── README.md
```
