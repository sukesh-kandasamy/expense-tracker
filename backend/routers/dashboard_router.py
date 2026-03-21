from fastapi import APIRouter, Depends
from controllers.dashboard_controller import get_summary
from models.expense_model import aggregate_monthly
from middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/summary")
async def get_dashboard_summary(user=Depends(get_current_user)):
    return await get_summary(user["id"])


@router.get("/monthly-trend")
async def get_dashboard_monthly_trend(skip: int = 0, limit: int = 6, start_date: str = None, end_date: str = None, user=Depends(get_current_user)):
    trend = await aggregate_monthly(user["id"], skip=skip, limit=limit, start_date=start_date, end_date=end_date)
    return [{"month": m["_id"], "total": m["total"]} for m in trend]
