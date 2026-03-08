from pydantic import BaseModel
from typing import Optional


class BudgetCreate(BaseModel):
    category: str = "overall"  # category name or "overall"
    month: str  # YYYY-MM
    limit: float


class BudgetOut(BaseModel):
    id: str
    category: str
    month: str
    limit: float
    spent: float = 0
    percentage: float = 0
