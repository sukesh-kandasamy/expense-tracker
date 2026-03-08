from bson import ObjectId
from database.connection import get_database

DEFAULT_CATEGORIES = [
    {"name": "Food", "icon": "Utensils", "color": "#FF6B6B", "is_default": True},
    {"name": "Transport", "icon": "Car", "color": "#4ECDC4", "is_default": True},
    {"name": "Entertainment", "icon": "Film", "color": "#45B7D1", "is_default": True},
    {"name": "Bills", "icon": "FileText", "color": "#96CEB4", "is_default": True},
    {"name": "Shopping", "icon": "ShoppingBag", "color": "#FFEAA7", "is_default": True},
    {"name": "Healthcare", "icon": "HeartPulse", "color": "#DDA0DD", "is_default": True},
    {"name": "Education", "icon": "GraduationCap", "color": "#74B9FF", "is_default": True},
    {"name": "Travel", "icon": "Plane", "color": "#FD79A8", "is_default": True},
    {"name": "Groceries", "icon": "ShoppingCart", "color": "#00B894", "is_default": True},
    {"name": "Other", "icon": "Package", "color": "#A29BFE", "is_default": True},
]


async def seed_defaults():
    db = get_database()
    existing = await db.categories.count_documents({"is_default": True})
    if existing == 0:
        await db.categories.insert_many(DEFAULT_CATEGORIES)


async def get_categories(user_id: str = None):
    db = get_database()
    query = {"$or": [{"is_default": True}]}
    if user_id:
        query["$or"].append({"user_id": user_id})
    cursor = db.categories.find(query)
    return await cursor.to_list(length=100)


async def create_category(category_data: dict):
    db = get_database()
    result = await db.categories.insert_one(category_data)
    category_data["_id"] = result.inserted_id
    return category_data


async def delete_category(category_id: str, user_id: str):
    db = get_database()
    result = await db.categories.delete_one({
        "_id": ObjectId(category_id),
        "user_id": user_id,
        "is_default": {"$ne": True}
    })
    return result.deleted_count > 0
