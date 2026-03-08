import google.generativeai as genai
from schemas.chatbot_schemas import ChatMessage, ChatResponse
from config.settings import GEMINI_API_KEY
from fastapi import HTTPException
from models.chatbot_model import store_chat_message

# Initialize Gemini if key is provided
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-2.5-flash-lite')
else:
    model = None

async def process_chat_message(user: dict, data: ChatMessage) -> ChatResponse:
    if not model:
        # Fallback if the user hasn't set their GEMINI_API_KEY yet
        return ChatResponse(reply="Please set your GEMINI_API_KEY in the backend to start chatting with me!")
        
    email = user["email"]
    name = user.get("name", "User")
    
    # 1. Store the user's incoming message
    await store_chat_message(email, "user", data.message)

    # Combine strict system persona prompt with user message
    system_prompt = (
        f"You are Trackr, an expert financial expense tracker AI assistant talking to a user named {name}. "
        "Keep your response concise, helpful, and directly related to finance, budgeting, or managing expenses. "
        "Do not use markdown formatting like **bold** or bullet points in your current configuration. "
        f"User Message: {data.message}"
    )
    
    try:
        response = await model.generate_content_async(system_prompt)
        reply_text = response.text.strip()
        
        # 2. Store the bot's generated reply
        await store_chat_message(email, "bot", reply_text)
        
        return ChatResponse(reply=reply_text)
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return ChatResponse(reply="I'm having trouble thinking right now. Please try again later!")
