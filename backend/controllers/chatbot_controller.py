import google.generativeai as genai
from schemas.chatbot_schemas import ChatMessage, ChatResponse
from config.settings import GEMINI_API_KEY
from fastapi import HTTPException
from models.chatbot_model import store_chat_message
import json
import re
from controllers import expense_controller
from schemas.expense_schemas import ExpenseCreate, ExpenseUpdate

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
    user_id = user["id"]
    
    # 1. Store the user's incoming message
    await store_chat_message(email, "user", data.message)

    # 2. Get current date context for the LLM
    from datetime import datetime
    current_date = datetime.now().strftime("%Y-%m-%d")

    # Combine strict system persona prompt with user message
    system_prompt = f"""
    You are Trackr, an expert financial expense tracker AI assistant talking to a user named {name}.
    Today's date is {current_date}.
    
    If the user wants to add, update, remove, or read their expenses, you MUST respond perfectly with a JSON block.
    DO NOT wrap the JSON in markdown code blocks like ```json ... ```. Just return raw JSON.
    
    The JSON structure MUST be exactly:
    {{"function": "<function_name>", "args": {{...}}, "message_from_llm": "<Response to the user confirming action>"}}
    
    Available functions:
    1. "add_expense"
       args: amount (number), category (string), description (string), date (YYYY-MM-DD), payment_method (string default 'Cash')
    2. "update_expense" 
       args: id (string), amount (number optional), category (string optional), description (string optional), date (YYYY-MM-DD optional)
    3. "remove_expense"
       args: id (string)
    4. "read_expense"
       args: category (string optional), limit (number optional, default 10)
       
    Example output for adding an expense:
    {{"function": "add_expense", "args": {{"amount": 45, "category": "Groceries", "description": "Whole Foods", "date": "2024-05-19"}}, "message_from_llm": "Amount 45 added to the groceries successfully"}}
    
    If the user's message is just a general question or conversation (not an action instruction), respond normally with helpful text. Keep it concise.
    
    User Message: {data.message}
    """
    
    try:
        response = await model.generate_content_async(system_prompt)
        reply_text = response.text.strip()
        
        # Check if the response looks like JSON
        if reply_text.startswith('{') and '"function"' in reply_text:
            try:
                # Remove markdown wrapping if the LLM disobeyed
                json_str = re.sub(r'```json\n|```', '', reply_text).strip()
                func_call = json.loads(json_str)
                
                func_name = func_call.get("function")
                args = func_call.get("args", {})
                message_from_llm = func_call.get("message_from_llm", "Action completed successfully.")
                
                # Execute the matched function
                if func_name == "add_expense":
                    expense_data = ExpenseCreate(**args)
                    await expense_controller.create_expense(expense_data, user_id)
                elif func_name == "update_expense":
                    expense_id = args.pop("id")
                    update_data = ExpenseUpdate(**args)
                    await expense_controller.update_expense(expense_id, user_id, update_data)
                elif func_name == "remove_expense":
                    expense_id = args.get("id")
                    await expense_controller.delete_expense(expense_id, user_id)
                elif func_name == "read_expense":
                    limit = args.get("limit", 10)
                    category = args.get("category")
                    # In a full implementation we would fetch these, pass them back to the LLM to summarize, 
                    # but for now we will just acknowledge the read intent.
                    pass
                
                # The final reply is the LLM's conversational text
                reply_text = message_from_llm
                
            except json.JSONDecodeError:
                print("Failed to decode Gemini JSON response:", reply_text)
                reply_text = "I understood your request but ran into a formatting issue. Could you try rephrasing?"
            except Exception as e:
                print("Function execution error:", e)
                reply_text = f"I tried to do that, but encountered an error."
        
        # 3. Store the bot's generated reply (either the natural text or the extracted message_from_llm)
        await store_chat_message(email, "bot", reply_text)
        
        return ChatResponse(reply=reply_text)
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return ChatResponse(reply="I'm having trouble thinking right now. Please try again later!")
