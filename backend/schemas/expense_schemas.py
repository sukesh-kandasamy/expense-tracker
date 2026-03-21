from pydantic import BaseModel
from typing import Optional


class ExpenseCreate(BaseModel):
    amount: float
    category: str
    date: str  # YYYY-MM-DD
    description: Optional[str] = ""
    payment_method: str = "Cash"


class ExpenseUpdate(BaseModel):
    amount: Optional[float] = None
    category: Optional[str] = None
    date: Optional[str] = None
    description: Optional[str] = None
    payment_method: Optional[str] = None


class ExpenseOut(BaseModel):
    id: str
    transaction_id: str
    amount: float
    category: str
    date: str
    description: str
    payment_method: str
    user_id: str
    created_at: str

class ExpenseBulkDelete(BaseModel):
    expense_ids: list[str]
