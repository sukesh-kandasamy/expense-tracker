from fastapi import APIRouter, Depends
from schemas.category_schemas import CategoryCreate
from controllers.category_controller import get_categories, create_category, delete_category
from middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/api/categories", tags=["Categories"])


@router.get("/")
async def get_categories_route(user=Depends(get_current_user)):
    return await get_categories(user["id"])


@router.post("/")
async def create_category_route(data: CategoryCreate, user=Depends(get_current_user)):
    return await create_category(data, user["id"])


@router.delete("/{category_id}")
async def delete_category_route(category_id: str, user=Depends(get_current_user)):
    return await delete_category(category_id, user["id"])
