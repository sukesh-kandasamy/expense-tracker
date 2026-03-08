from bson import ObjectId
from database.connection import get_database

DEFAULT_CATEGORIES = [
    {"name": "Food", "icon": "Utensils", "color": "#FF6B6B"},
    {"name": "Transport", "icon": "Car", "color": "#4ECDC4"},
    {"name": "Entertainment", "icon": "Film", "color": "#45B7D1"},
    {"name": "Bills", "icon": "FileText", "color": "#96CEB4"},
    {"name": "Shopping", "icon": "ShoppingBag", "color": "#FFEAA7"},
    {"name": "Healthcare", "icon": "HeartPulse", "color": "#DDA0DD"},
    {"name": "Education", "icon": "GraduationCap", "color": "#74B9FF"},
    {"name": "Travel", "icon": "Plane", "color": "#FD79A8"},
    {"name": "Groceries", "icon": "ShoppingCart", "color": "#00B894"},
    {"name": "Other", "icon": "Package", "color": "#A29BFE"},
]


async def seed_user_categories(user_id: str):
    """Seed the default categories for a newly signed up user."""
    db = get_database()
    user_defaults = [
        {"name": cat["name"], "icon": cat["icon"], "color": cat["color"], "user_id": user_id, "is_default": True}
        for cat in DEFAULT_CATEGORIES
    ]
    await db.categories.insert_many(user_defaults)


async def get_categories(user_id: str):
    db = get_database()
    
    # Backward compatibility: Auto-seed if the user has no categories at all
    count = await db.categories.count_documents({"user_id": user_id})
    if count == 0:
        await seed_user_categories(user_id)
        
    query = {"user_id": user_id} if user_id else {}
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
