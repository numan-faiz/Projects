# Nova Chat

Full-stack AI chatbot with conversational memory using LangChain + Groq, FastAPI, MySQL, and Next.js.

## Architecture

- **Backend**: FastAPI (Python) with SQLAlchemy ORM, JWT auth, and LangChain Groq LLM integration.
- **Frontend**: Next.js 14 (App Router) with TypeScript and Tailwind CSS.
- **Database**: MySQL ( your Database name)
- **Memory**: Conversation history is stored in the database — no in-memory stores. Survives server restarts.


## Database Setup (Laragon)

1. Open Laragon and make sure MySQL is running.
2. Open phpMyAdmin (or any MySQL client) and run:

```sql
CREATE DATABASE use laragon postgresql or sqlite whatever you want to connect;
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

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the dev server
npm run dev
```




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

