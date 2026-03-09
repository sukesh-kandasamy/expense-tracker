from fastapi import APIRouter, Depends
from middleware.auth_middleware import get_current_user
from schemas.chatbot_schemas import ChatMessage, ChatResponse
from controllers.chatbot_controller import process_chat_message
from models.chatbot_model import get_chat_history, get_global_chat_history

router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])

@router.post("/", response_model=ChatResponse)
async def chat_with_bot(
    data: ChatMessage,
    current_user: dict = Depends(get_current_user)
):
    """
    Process a chat message from the user.
    Requires Authentication.
    """
    return await process_chat_message(current_user, data)

@router.get("/welcome", response_model=ChatResponse)
async def welcome_message(
    current_user: dict = Depends(get_current_user)
):
    """
    Provide a personalized welcome message based on the authenticated user.
    """
    first_name = current_user.get("name", "there").split(" ")[0]
    return ChatResponse(reply=f"Hello {first_name}, I am Trackr, your chatbot help to track your expense related things, you can feel free to ask about anything about expenses.")


@router.get("/history")
async def fetch_chat_history(
    skip: int = 0,
    limit: int = 5,
    current_user: dict = Depends(get_current_user)
):
    """
    Fetch paginated chat history for the user.
    """
    email = current_user["email"]
    messages = await get_chat_history(email, skip, limit)
    
    # Return messages sorted ascending so the frontend can naturally display them
    messages.reverse()
    
    return {"messages": messages}

@router.get("/global_history")
async def fetch_global_history(limit: int = 50):
    """
    Fetch global chat history across all users for the /test log page.
    Unauthenticated route for monitoring.
    """
    messages = await get_global_chat_history(limit)
    return {"messages": messages}
