from fastapi import APIRouter, Depends, Query
from typing import Optional
from schemas.expense_schemas import ExpenseCreate, ExpenseUpdate, ExpenseBulkDelete
from controllers.expense_controller import (
    create_expense, get_expenses, get_expense,
    update_expense, delete_expense, delete_multiple_expenses,
    get_recycled_expenses, restore_expense, permanent_delete_expense
)
from middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/api/expenses", tags=["Expenses"])


@router.post("/")
async def create_expense_route(data: ExpenseCreate, user=Depends(get_current_user)):
    return await create_expense(data, user["id"])


@router.get("/")
async def get_expenses_route(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    sort_by: str = Query("date"),
    sort_order: str = Query("desc"),
    category: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    payment_method: Optional[str] = None,
    user=Depends(get_current_user)
):
    return await get_expenses(
        user["id"], page, limit, sort_by, sort_order,
        category, date_from, date_to, payment_method
    )


@router.get("/recycled")
async def get_recycled_expenses_route(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    user=Depends(get_current_user)
):
    return await get_recycled_expenses(user["id"], page, limit)


@router.get("/{expense_id}")
async def get_expense_route(expense_id: str, user=Depends(get_current_user)):
    return await get_expense(expense_id, user["id"])


@router.put("/{expense_id}")
async def update_expense_route(expense_id: str, data: ExpenseUpdate, user=Depends(get_current_user)):
    return await update_expense(expense_id, user["id"], data)


@router.put("/{expense_id}/restore")
async def restore_expense_route(expense_id: str, user=Depends(get_current_user)):
    return await restore_expense(expense_id, user["id"])


@router.post("/bulk-delete")
async def delete_multiple_expenses_route(data: ExpenseBulkDelete, user=Depends(get_current_user)):
    return await delete_multiple_expenses(data, user["id"])


@router.delete("/{expense_id}")
async def delete_expense_route(expense_id: str, user=Depends(get_current_user)):
    return await delete_expense(expense_id, user["id"])


@router.delete("/{expense_id}/permanent")
async def permanent_delete_expense_route(expense_id: str, user=Depends(get_current_user)):
    return await permanent_delete_expense(expense_id, user["id"])
