from database.connection import get_database
from datetime import datetime, timezone

async def store_chat_message(email: str, sender: str, text: str):
    """
    Stores a single chat message into the chat_history collection.
    Uses the user's email as the identifier.
    Sender should be 'user' or 'bot'.
    """
    db = get_database()
    message_doc = {
        "email": email,
        "sender": sender,
        "text": text,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_history.insert_one(message_doc)


async def get_chat_history(email: str, skip: int = 0, limit: int = 5):
    """
    Retrieves the chat history for a user with pagination.
    Sorts by timestamp descending to get newest first, then we can format them.
    """
    db = get_database()
    cursor = db.chat_history.find({"email": email}).sort("timestamp", -1).skip(skip).limit(limit)
    history = await cursor.to_list(length=limit)
    
    formatted_history = []
    for doc in history:
        formatted_history.append({
            "id": str(doc["_id"]),
            "sender": doc["sender"],
            "text": doc["text"],
            "timestamp": doc["timestamp"]
        })
    return formatted_history
