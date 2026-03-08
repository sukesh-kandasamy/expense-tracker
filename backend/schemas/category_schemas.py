from pydantic import BaseModel
from typing import Optional


class CategoryCreate(BaseModel):
    name: str
    icon: str = "📦"
    color: str = "#A29BFE"


class CategoryOut(BaseModel):
    id: str
    name: str
    icon: str
    color: str
    is_default: bool = False
    user_id: Optional[str] = None
