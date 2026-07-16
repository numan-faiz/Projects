import os

from langchain_core.messages import AIMessage, HumanMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_groq import ChatGroq

from .models import Message

# Lazy-initialized so that load_dotenv() in main.py runs first.
_chain = None


def _get_chain():
    """Return the cached LangChain pipeline, creating it on first call."""
    global _chain
    if _chain is not None:
        return _chain

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY environment variable is not set")

    llm = ChatGroq(
        model="openai/gpt-oss-120b",
        temperature=0.7,
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a helpful AI assistant."),
        MessagesPlaceholder(variable_name="history"),
        ("human", "{user_input}"),
    ])

    _chain = prompt | llm | StrOutputParser()
    return _chain


def generate_reply(db_messages: list[Message], user_message: str) -> str:
    """
    Reconstruct conversational memory from the database and generate an AI reply.

    Converts each DB row into a LangChain HumanMessage or AIMessage, then invokes
    the Groq chain with the full history. No in-memory store — memory survives restarts.
    """
    # Convert DB message rows into LangChain message objects.
    history: list = []
    for msg in db_messages:
        if msg.role == "user":
            history.append(HumanMessage(content=msg.content))
        elif msg.role == "assistant":
            history.append(AIMessage(content=msg.content))

    chain = _get_chain()
    return chain.invoke({"history": history, "user_input": user_message})
