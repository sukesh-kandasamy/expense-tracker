from fastapi import APIRouter, Depends
from middleware.auth_middleware import get_current_user
from schemas.chatbot_schemas import ChatMessage, ChatResponse
from controllers.chatbot_controller import process_chat_message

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
    return await process_chat_message(current_user["id"], data)

@router.get("/welcome", response_model=ChatResponse)
async def welcome_message(
    current_user: dict = Depends(get_current_user)
):
    """
    Provide a personalized welcome message based on the authenticated user.
    """
    first_name = current_user.get("name", "there").split(" ")[0]
    return ChatResponse(reply=f"Hi {first_name}! How can I help you with your expense tracking today?")
