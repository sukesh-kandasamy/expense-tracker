from pydantic import BaseModel
from typing import List


class CategoryBreakdown(BaseModel):
    category: str
    total: float


class MonthlySpending(BaseModel):
    month: str
    total: float


class BudgetAlert(BaseModel):
    category: str
    month: str
    limit: float
    spent: float
    percentage: float


class DashboardSummary(BaseModel):
    total_expenses: float
    monthly_expenses: float
    category_breakdown: List[CategoryBreakdown]
    monthly_trend: List[MonthlySpending]
    recent_transactions: List[dict]
    budget_alerts: List[BudgetAlert]
