from models.category_model import (
    get_categories as model_get_list,
    create_category as model_create,
    delete_category as model_delete,
    seed_defaults
)
from schemas.category_schemas import CategoryCreate
from fastapi import HTTPException, status


async def initialize_defaults():
    await seed_defaults()


async def get_categories(user_id: str):
    categories = await model_get_list(user_id)
    for c in categories:
        c["id"] = str(c.pop("_id"))
    return categories


async def create_category(data: CategoryCreate, user_id: str):
    category_data = {
        **data.model_dump(),
        "user_id": user_id,
        "is_default": False
    }
    category = await model_create(category_data)
    category["id"] = str(category.pop("_id"))
    return category


async def delete_category(category_id: str, user_id: str):
    deleted = await model_delete(category_id, user_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found or cannot delete default category"
        )
    return {"message": "Category deleted successfully"}
