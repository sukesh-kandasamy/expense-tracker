from schemas.chatbot_schemas import ChatMessage, ChatResponse

async def process_chat_message(user_id: str, data: ChatMessage) -> ChatResponse:
    # Here, we can integrate actual logic or an AI model later
    # For now, we will return a simulated dynamic response acknowledging the user's message
    user_msg = data.message.lower()
    
    reply = f"I received your message: '{data.message}'. Currently, I am a demo bot waiting for full AI integration!"
    
    if "expense" in user_msg or "spend" in user_msg:
        reply = "It sounds like you want to talk about your expenses! Soon I'll be able to pull your exact data."
    elif "budget" in user_msg:
        reply = "Budgets are a great way to save money. I'll be able to analyze yours shortly!"
    elif "hi" in user_msg or "hello" in user_msg:
        reply = "Hello there! How can I help you track your finances today?"
        
    return ChatResponse(reply=reply)
