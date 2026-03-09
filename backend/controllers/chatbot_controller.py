import asyncio
import concurrent.futures
from datetime import datetime
import google.generativeai as genai
from schemas.chatbot_schemas import ChatMessage, ChatResponse
from config.settings import GEMINI_API_KEY
from fastapi import HTTPException
from models.chatbot_model import store_chat_message, get_chat_history, store_llm_log
import json
import re
from controllers import expense_controller
from schemas.expense_schemas import ExpenseCreate, ExpenseUpdate
from models.category_model import get_categories

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-2.5-flash')
else:
    model = None

async def process_chat_message(user: dict, data: ChatMessage) -> ChatResponse:
    if not GEMINI_API_KEY:
        return ChatResponse(reply="Please set your GEMINI_API_KEY in the backend to start chatting with me!")
        
    email = user["email"]
    name = user.get("name", "User")
    user_id = user["id"]
    
    await store_chat_message(email, "user", data.message)

    current_date = datetime.now().strftime("%Y-%m-%d")
    user_categories = await get_categories(user_id)
    category_names = ", ".join([c["name"] for c in user_categories]) if user_categories else "None setup"
    
    recent_history = await get_chat_history(email, skip=0, limit=8)
    recent_history = list(reversed(recent_history))
    
    sdk_history = []
    for msg in recent_history:
        role = "user" if msg['sender'] == "user" else "model"
        # Skip the very last message we just inserted as "user" since we'll pass it to send_message
        sdk_history.append({"role": role, "parts": [msg['text']]})
        
    # Remove the very last element because send_message will append it natively
    if sdk_history and sdk_history[-1]["role"] == "user" and sdk_history[-1]["parts"][0] == data.message:
        sdk_history.pop()

    loop = asyncio.get_running_loop()

    def add_expense_tool(amount: float, date: str, description: str, category: str, payment_method: str) -> str:
        """Adds a new expense to the database. You MUST prompt the user for payment_method before using this."""
        expense_data = ExpenseCreate(amount=amount, date=date, description=description, category=category, payment_method=payment_method)
        try:
            future = asyncio.run_coroutine_threadsafe(expense_controller.create_expense(expense_data, user_id), loop)
            future.result(timeout=5)
            return f"Successfully added {amount} for {description}."
        except Exception as e:
            return f"Error adding expense: {e}"

    def update_expense_tool(id: str, amount: float = None, category: str = None, description: str = None, date: str = None, payment_method: str = None) -> str:
        """Updates an existing expense in the database."""
        args_dict = {k: v for k, v in locals().items() if v is not None and k != "id"}
        update_data = ExpenseUpdate(**args_dict)
        try:
            future = asyncio.run_coroutine_threadsafe(expense_controller.update_expense(id, user_id, update_data), loop)
            future.result(timeout=5)
            return f"Successfully updated expense {id}."
        except Exception as e:
            return f"Error updating expense: {e}"

    def remove_expense_tool(id: str) -> str:
        """Removes an expense from the database by its exact Object ID."""
        try:
            future = asyncio.run_coroutine_threadsafe(expense_controller.delete_expense(id, user_id), loop)
            future.result(timeout=5)
            return f"Successfully removed expense {id}."
        except Exception as e:
            return f"Error removing expense: {e}"
            
    def read_expense_tool(category: str = None, payment_method: str = None, date_from: str = None, date_to: str = None, description: str = None, limit: int = 10) -> str:
        """Reads recent expenses from the database, useful to find exact Object 'id' before deleting, or answering user queries."""
        try:
            future = asyncio.run_coroutine_threadsafe(expense_controller.get_expenses(user_id=user_id, limit=limit, category=category, payment_method=payment_method, date_from=date_from, date_to=date_to, description=description), loop)
            result = future.result(timeout=5)
            expenses = result.get("expenses", [])
            if not expenses:
                return "No expenses found matching the criteria."
            
            output = f"Found {len(expenses)} expenses:\n"
            for e in expenses:
                output += f"ID: {e.get('id', 'N/A')} - Date: {e.get('date')} - Amount: {e.get('amount')} - Category: {e.get('category')} - Desc: {e.get('description')} - Payment: {e.get('payment_method')}\n"
            return output
        except Exception as e:
            return f"Error reading expenses: {e}"

    def read_recycled_expense_tool(limit: int = 10) -> str:
        """Reads recent expenses from the recycle bin. Use this to find exact Object 'id' for items the user wants to restore."""
        try:
            future = asyncio.run_coroutine_threadsafe(expense_controller.get_recycled_expenses(user_id=user_id, limit=limit), loop)
            result = future.result(timeout=5)
            expenses = result.get("expenses", [])
            if not expenses:
                return "The recycle bin is empty."
            
            output = f"Found {len(expenses)} items in the recycle bin:\n"
            for e in expenses:
                output += f"ID: {e.get('id', 'N/A')} - Date: {e.get('date')} - Amount: {e.get('amount')} - Category: {e.get('category')} - Desc: {e.get('description')} - Payment: {e.get('payment_method')}\n"
            return output
        except Exception as e:
            return f"Error reading recycle bin: {e}"

    def restore_expense_tool(id: str) -> str:
        """Restores an expense from the recycle bin back to the active tracking list using its exact Object ID."""
        try:
            future = asyncio.run_coroutine_threadsafe(expense_controller.restore_expense(id, user_id), loop)
            future.result(timeout=5)
            return f"Successfully restored expense {id}."
        except Exception as e:
            return f"Error restoring expense: {e}"

    system_instruction = f"""You are Trackr, an expert financial expense tracker AI assistant talking to {name}.
Today's date is {current_date}.
Valid categories: {category_names}.
Payment methods allowed: Cash, UPI, Credit Card, Debit Card, Bank transfer, Other.

Strict Rules:
1. ALWAYS QUERY FIRST: Do not trust your chat history for the absolute state of the user's data. If the user asks you to edit, view, or analyze their transactions, YOU MUST ALWAYS run `read_expense_tool` FIRST to see the live database before responding.
2. Smart Categorization: Intelligently assign obvious missing categories (e.g. Netflix = Entertainment, Gas = Transport). NEVER ask for a category if it's obvious.
3. Clarifying Questions: If you are about to add/create an expense but the user omitted the 'payment_method' or 'amount', YOU MUST politely ASK THEM for it in your conversational response. Do not invoke add_expense_tool until you have the required variables.
4. Context/Deletions: If the user asks to "Delete that", "Remove my lunch", or "Remove transactions from [date]", YOU MUST ALWAYS use 'read_expense_tool' FIRST (passing date_from/date_to if necessary) to find the exact IDs of the matching expenses. Once you have the IDs, invoke 'remove_expense_tool' on each matched ID.
5. Restorations: If the user asks you to "restore", "recover", or "undelete", you MUST ALWAYS use 'read_recycled_expense_tool' FIRST, and then run 'restore_expense_tool' on the matched ID.
6. Display Data Hook: If the user asks you to LIST or SHOW their expenses, use read_expense_tool. At the END of your conversational response, you MUST append a markdown block with the JSON list of expenses you fetched so the UI can render its tables. ONLY INCLUDE 'date', 'category', 'amount', 'description'.
Format EXACTLY like this at the end of your message:
```json expenses
[{{"date": "2024-05-19", "category": "Food", "amount": 45, "description": "Lunch"}}]
```
"""

    def sync_gemini_call():
        gemini_model = genai.GenerativeModel(
            model_name='gemini-2.5-flash',
            tools=[add_expense_tool, update_expense_tool, remove_expense_tool, read_expense_tool, read_recycled_expense_tool, restore_expense_tool],
            system_instruction=system_instruction
        )
        chat = gemini_model.start_chat(history=sdk_history, enable_automatic_function_calling=True)
        resp = chat.send_message(data.message)
        
        reply_text = resp.text
        
        # Fallback formatting: if the AI forgets to wrap the JSON in Markdown, do it manually
        if "[{" in reply_text and "}]" in reply_text and "```json expenses" not in reply_text:
            try:
                # Find the JSON array substring
                start_idx = reply_text.find("[{")
                end_idx = reply_text.rfind("}]") + 2
                json_part = reply_text[start_idx:end_idx]
                
                # Check if it parses
                json.loads(json_part)
                
                # Replace the raw JSON with the markdown block
                reply_text = reply_text[:start_idx] + f"\n```json expenses\n{json_part}\n```\n" + reply_text[end_idx:]
            except json.JSONDecodeError:
                pass


        # Serialize the complex protobuf models into strict python dictionaries for MongoDB
        raw_dump = []
        for item in chat.history:
            parts_out = []
            for part in item.parts:
                if hasattr(part, 'text') and part.text:
                    parts_out.append({"text": part.text})
                elif hasattr(part, 'function_call') and part.function_call:
                    # function_call args behaves like a pb dict
                    fc_args = {k: v for k, v in part.function_call.args.items()} if hasattr(part.function_call.args, 'items') else dict(part.function_call.args)
                    parts_out.append({"function_call": {"name": part.function_call.name, "args": fc_args}})
                elif hasattr(part, 'function_response') and part.function_response:
                    fr_dict = {k: v for k, v in part.function_response.response.items()} if hasattr(part.function_response.response, 'items') else dict(part.function_response.response)
                    parts_out.append({"function_response": {"name": part.function_response.name, "response": fr_dict}})
            raw_dump.append({"role": item.role, "parts": parts_out})
            
        return reply_text, raw_dump

    try:
        with concurrent.futures.ThreadPoolExecutor() as pool:
            reply_text, raw_history_dump = await loop.run_in_executor(pool, sync_gemini_call)
            
            # Fire-and-forget store the fully resolved raw JSON interaction to MongoDB
            asyncio.create_task(store_llm_log(email, raw_history_dump))
            
    except Exception as e:
        print(f"Gemini API Error: {e}")
        reply_text = "I'm having trouble thinking right now. Please try again later!"
        
    await store_chat_message(email, "bot", reply_text.strip())
    return ChatResponse(reply=reply_text.strip())
