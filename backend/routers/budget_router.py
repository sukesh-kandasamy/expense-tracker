from fastapi import APIRouter, Depends, Query
from typing import Optional
from schemas.budget_schemas import BudgetCreate
from controllers.budget_controller import set_budget, get_budgets, delete_budget
from middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/api/budgets", tags=["Budgets"])


@router.post("/")
async def set_budget_route(data: BudgetCreate, user=Depends(get_current_user)):
    return await set_budget(data, user["id"])


@router.get("/")
async def get_budgets_route(
    month: Optional[str] = Query(None),
    user=Depends(get_current_user)
):
    return await get_budgets(user["id"], month)


@router.delete("/{budget_id}")
async def delete_budget_route(budget_id: str, user=Depends(get_current_user)):
    return await delete_budget(budget_id, user["id"])
