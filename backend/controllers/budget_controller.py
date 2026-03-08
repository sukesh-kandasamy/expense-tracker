from models.budget_model import (
    create_or_update_budget as model_upsert,
    get_budgets as model_get_list,
    delete_budget as model_delete,
    get_budget_with_spent
)
from schemas.budget_schemas import BudgetCreate
from fastapi import HTTPException, status


async def set_budget(data: BudgetCreate, user_id: str):
    budget_data = {
        **data.model_dump(),
        "user_id": user_id
    }
    budget = await model_upsert(budget_data)
    budget["id"] = str(budget.pop("_id"))
    return budget


async def get_budgets(user_id: str, month: str = None):
    if month:
        return await get_budget_with_spent(user_id, month)

    budgets = await model_get_list(user_id)
    for b in budgets:
        b["id"] = str(b.pop("_id"))
    return budgets


async def delete_budget(budget_id: str, user_id: str):
    deleted = await model_delete(budget_id, user_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Budget not found"
        )
    return {"message": "Budget deleted successfully"}
