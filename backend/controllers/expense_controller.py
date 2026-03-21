from datetime import datetime, timezone
import uuid
import asyncio
from fastapi import HTTPException, status
from models.user_model import find_user_by_id
from models.budget_model import get_budget_with_spent
from controllers.budget_controller import send_budget_alert
from models.expense_model import (
    create_expense as model_create,
    get_expenses as model_get_list,
    get_expense_by_id as model_get_one,
    update_expense as model_update,
    delete_expense as model_delete,
    delete_multiple_expenses as model_delete_multiple,
    get_recycled_expenses as model_get_recycled_list,
    restore_expense as model_restore,
    permanent_delete_expense as model_permanent_delete
)
from schemas.expense_schemas import ExpenseCreate, ExpenseUpdate, ExpenseBulkDelete


import threading

async def create_expense(data: ExpenseCreate, user_id: str):
    expense_data = {
        **data.model_dump(),
        "user_id": user_id,
        "transaction_id": str(uuid.uuid4()),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    expense = await model_create(expense_data)

    try:
        user = await find_user_by_id(user_id)
        if user and user.get("email"):
            month = expense_data.get("date", "")[:7]
            print(f"[BUDGET TRACE] Found user {user.get('email')}, checking budgets for month {month}", flush=True)
            if month:
                budgets = await get_budget_with_spent(user_id, month)
                print(f"[BUDGET TRACE] Found {len(budgets)} budgets for user", flush=True)
                for b in budgets:
                    b_cat = b.get("category", "").lower()
                    e_cat = expense_data.get("category", "").lower()
                    if b_cat == "overall" or b_cat == e_cat:
                        limit = int(b.get("limit"))
                        spent = int(b.get("spent"))
                        amount = int(data.amount)

                        print("Spend: ",spent, " Limit: ", limit, " Amount: ", amount)

                        
                        print(f"[BUDGET CHECK] Category: {b_cat}, Limit: {limit}, Spent: {spent}, Amount: {amount}", flush=True)
                        # if spent > limit and (spent - amount) <= limit:
                        if 1==1:
                            print(f"[BUDGET ALERT TRIGGRED] Dispatching thread...", flush=True)
                            percentage = (spent / limit * 100) if limit > 0 else 0
                            user_name = user.get("name", "User")
                            category_name = b.get("category", "Overall")
                            
                            user_currency = user.get("currency", "USD")
                            currency_symbol = "$"
                            if user_currency == "INR":
                                currency_symbol = "₹"
                            elif user_currency == "EURO":
                                currency_symbol = "€"
                            
                            t = threading.Thread(
                                target=send_budget_alert,
                                args=(user["email"], user_name, category_name, limit, spent, percentage, currency_symbol)
                            )
                            t.daemon = True
                            t.start()
                            break
    except Exception as e:
        print(f"Error checking budget alert: {e}", flush=True)

    expense["id"] = str(expense.pop("_id"))
    return expense


async def get_expenses(user_id: str, page: int = 1, limit: int = 10,
                       sort_by: str = "date", sort_order: str = "desc",
                       category: str = None, date_from: str = None,
                       date_to: str = None, payment_method: str = None,
                       description: str = None):
    skip = (page - 1) * limit
    order = -1 if sort_order == "desc" else 1
    expenses, total = await model_get_list(
        user_id, skip, limit, sort_by, order,
        category, date_from, date_to, payment_method, description
    )

    for e in expenses:
        e["id"] = str(e.pop("_id"))

    return {
        "expenses": expenses,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }


async def get_expense(expense_id: str, user_id: str):
    expense = await model_get_one(expense_id, user_id)
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")
    expense["id"] = str(expense.pop("_id"))
    return expense


async def update_expense(expense_id: str, user_id: str, data: ExpenseUpdate):
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields to update")

    expense = await model_update(expense_id, user_id, update_data)
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")
    expense["id"] = str(expense.pop("_id"))
    return expense


async def delete_expense(expense_id: str, user_id: str):
    deleted = await model_delete(expense_id, user_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")
    return {"message": "Expense moved to recycle bin successfully"}

async def delete_multiple_expenses(data: ExpenseBulkDelete, user_id: str):
    count = await model_delete_multiple(data.expense_ids, user_id)
    if not count:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No expenses found to delete")
    return {"message": f"{count} expenses moved to recycle bin successfully"}

async def get_recycled_expenses(user_id: str, page: int = 1, limit: int = 10):
    skip = (page - 1) * limit
    expenses, total = await model_get_recycled_list(user_id, skip, limit)

    for e in expenses:
        e["id"] = str(e.pop("_id"))

    return {
        "expenses": expenses,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }

async def restore_expense(expense_id: str, user_id: str):
    restored = await model_restore(expense_id, user_id)
    if not restored:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found in recycle bin")
    return {"message": "Expense restored successfully"}

async def permanent_delete_expense(expense_id: str, user_id: str):
    deleted = await model_permanent_delete(expense_id, user_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found in recycle bin")
    return {"message": "Expense permanently deleted"}
