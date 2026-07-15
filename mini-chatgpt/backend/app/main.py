# Load .env before any other imports that need env vars.
from pathlib import Path

try:
    from dotenv import load_dotenv
    env_path = Path(__file__).resolve().parent.parent / ".env"
    load_dotenv(dotenv_path=env_path)
except ImportError:
    pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from .database import Base, engine
from .routers import auth, chat

app = FastAPI(title="Nova Chat API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chat.router)


@app.on_event("startup")
def on_startup():
    """Create tables and add missing columns if needed."""
    Base.metadata.create_all(bind=engine)

    with engine.connect() as conn:
        inspector = inspect(conn)
        existing = inspector.get_columns("users") if "users" in inspector.get_table_names() else []

        has_username = any(c["name"] == "username" for c in existing)

        if not has_username:
            conn.execute(text("ALTER TABLE users ADD COLUMN username VARCHAR(50)"))
            conn.execute(text("CREATE UNIQUE INDEX ix_users_username ON users (username)"))
            conn.commit()


@app.get("/")
def root():
    return {"message": "Nova Chat API is running"}
