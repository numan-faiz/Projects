from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..llm import generate_reply
from ..models import Chat, Message, User
from ..schemas import (
    ChatCreateResponse,
    ChatListResponse,
    MessageCreate,
    MessageResponse,
)

router = APIRouter(prefix="/chats", tags=["chats"])


@router.post("", response_model=ChatCreateResponse, status_code=status.HTTP_201_CREATED)
def create_chat(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new empty chat for the current user."""
    chat = Chat(title="New Chat", user_id=current_user.id)
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat


@router.get("", response_model=list[ChatListResponse])
def list_chats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all chats for the current user, newest first."""
    chats = (
        db.query(Chat)
        .filter(Chat.user_id == current_user.id)
        .order_by(Chat.created_at.desc())
        .all()
    )
    return chats


@router.get("/{chat_id}/messages", response_model=list[MessageResponse])
def get_messages(
    chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return all messages for a chat (must belong to current user)."""
    chat = db.query(Chat).filter(Chat.id == chat_id, Chat.user_id == current_user.id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")

    # Messages are ordered by created_at ASC via the relationship default.
    return chat.messages


@router.post("/{chat_id}/messages", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def send_message(
    chat_id: int,
    payload: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Send a message in a chat and get the AI's reply."""
    chat = db.query(Chat).filter(Chat.id == chat_id, Chat.user_id == current_user.id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")

    # 1. Save the user's message to the DB.
    user_msg = Message(chat_id=chat.id, role="user", content=payload.content)
    db.add(user_msg)
    db.commit()

    # 2. Load all previous messages from this chat (ordered by time ASC) to build memory.
    all_messages = (
        db.query(Message)
        .filter(Message.chat_id == chat.id)
        .order_by(Message.created_at.asc())
        .all()
    )

    # 3. Generate the AI reply using DB-backed conversational memory.
    #    all_messages includes the just-saved user message, but generate_reply
    #    converts all prior user/assistant messages into LangChain history objects
    #    and the new user_message is passed separately — so the LLM sees full context.
    reply_text = generate_reply(all_messages[:-1], payload.content)

    # 4. Save the AI's reply.
    assistant_msg = Message(chat_id=chat.id, role="assistant", content=reply_text)
    db.add(assistant_msg)

    # 5. Auto-title: if this is the first user message and title is still default,
    #    generate a short title from the first ~6 words.
    user_message_count = (
        db.query(Message)
        .filter(Message.chat_id == chat.id, Message.role == "user")
        .count()
    )
    if user_message_count == 1 and chat.title == "New Chat":
        words = payload.content.strip().split()
        chat.title = " ".join(words[:6])
        if len(words) > 6:
            chat.title += "..."

    db.commit()
    db.refresh(assistant_msg)
    return assistant_msg


@router.delete("/{chat_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chat(
    chat_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a chat and all its messages (must belong to current user)."""
    chat = db.query(Chat).filter(Chat.id == chat_id, Chat.user_id == current_user.id).first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    db.delete(chat)
    db.commit()
