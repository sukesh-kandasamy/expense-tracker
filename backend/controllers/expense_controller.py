from datetime import datetime, timezone
from fastapi import HTTPException, status

from models.expense_model import (
    create_expense as model_create,
    get_expenses as model_get_list,
    get_expense_by_id as model_get_one,
    update_expense as model_update,
    delete_expense as model_delete
)
from schemas.expense_schemas import ExpenseCreate, ExpenseUpdate


async def create_expense(data: ExpenseCreate, user_id: str):
    expense_data = {
        **data.model_dump(),
        "user_id": user_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    expense = await model_create(expense_data)
    expense["id"] = str(expense.pop("_id"))
    return expense


async def get_expenses(user_id: str, page: int = 1, limit: int = 10,
                       sort_by: str = "date", sort_order: str = "desc",
                       category: str = None, date_from: str = None,
                       date_to: str = None, payment_method: str = None):
    skip = (page - 1) * limit
    order = -1 if sort_order == "desc" else 1
    expenses, total = await model_get_list(
        user_id, skip, limit, sort_by, order,
        category, date_from, date_to, payment_method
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
    return {"message": "Expense deleted successfully"}
