from datetime import datetime, timezone

from models.expense_model import (
    aggregate_by_category,
    aggregate_monthly,
    get_total_expenses,
    get_expenses
)
from models.budget_model import get_budget_with_spent


async def get_summary(user_id: str):
    now = datetime.now(timezone.utc)
    current_month = now.strftime("%Y-%m")

    # Total expenses (all time)
    total = await get_total_expenses(user_id)

    # This month's expenses
    monthly = await get_total_expenses(user_id, current_month)

    # Category breakdown (all time)
    cat_breakdown = await aggregate_by_category(user_id)
    category_data = [{"category": c["_id"], "total": c["total"]} for c in cat_breakdown]

    # Monthly spending trend (initial 6 months)
    monthly_data = await aggregate_monthly(user_id, skip=0, limit=6)
    monthly_trend = [{"month": m["_id"], "total": m["total"]} for m in monthly_data]

    # Recent transactions (last 5)
    recent, _ = await get_expenses(user_id, skip=0, limit=5, sort_by="date", sort_order=-1)
    for r in recent:
        r["id"] = str(r.pop("_id"))

    # Budget alerts (budgets > 80% spent)
    budgets = await get_budget_with_spent(user_id, current_month)
    alerts = [b for b in budgets if b["percentage"] >= 80]

    return {
        "total_expenses": total,
        "monthly_expenses": monthly,
        "category_breakdown": category_data,
        "monthly_trend": monthly_trend,
        "recent_transactions": recent,
        "budget_alerts": alerts
    }
