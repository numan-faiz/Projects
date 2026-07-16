from datetime import datetime

from pydantic import BaseModel, ConfigDict


# ── User ──────────────────────────────────────────────

class UserCreate(BaseModel):
    username: str
    email: str
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: str
    created_at: datetime


class UserLogin(BaseModel):
    username: str
    password: str


# ── Chat ──────────────────────────────────────────────

class ChatCreateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    created_at: datetime


class ChatListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    created_at: datetime


# ── Message ───────────────────────────────────────────

class MessageCreate(BaseModel):
    content: str


class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    chat_id: int
    role: str
    content: str
    created_at: datetime


# ── Auth ──────────────────────────────────────────────

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
