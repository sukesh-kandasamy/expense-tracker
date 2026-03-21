from database.connection import get_database
from bson.objectid import ObjectId

async def find_user_by_email(email: str):
    db = get_database()
    return await db.users.find_one({"email": email})

async def find_user_by_id(user_id: str):
    db = get_database()
    return await db.users.find_one({"_id": ObjectId(user_id)})


async def create_user(user_data: dict):
    db = get_database()
    result = await db.users.insert_one(user_data)
    user_data["_id"] = result.inserted_id
    return user_data


async def store_user_token(user_id: str, token: str, expires_at: str):
    from bson.objectid import ObjectId
    db = get_database()
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"active_token": token, "token_expires_at": expires_at}}
    )


async def find_user_by_token(token: str):
    db = get_database()
    return await db.users.find_one({"active_token": token})

async def update_user_profile(user_id: str, update_data: dict):
    db = get_database()
    return await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update_data}
    )


async def ensure_indexes():
    db = get_database()
    await db.users.create_index("email", unique=True)
