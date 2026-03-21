from bson import ObjectId
from database.connection import get_database
from datetime import datetime, timezone


async def create_expense(expense_data: dict):
    db = get_database()
    result = await db.expenses.insert_one(expense_data)
    expense_data["_id"] = result.inserted_id
    return expense_data


async def get_expenses(user_id: str, skip: int = 0, limit: int = 10,
                       sort_by: str = "date", sort_order: int = -1,
                       category: str = None, date_from: str = None,
                       date_to: str = None, payment_method: str = None,
                       description: str = None):
    db = get_database()
    query = {"user_id": user_id}

    if category:
        query["category"] = category
    if payment_method:
        query["payment_method"] = payment_method
    if description:
        query["description"] = {"$regex": description, "$options": "i"}
    if date_from or date_to:
        query["date"] = {}
        if date_from:
            query["date"]["$gte"] = date_from
        if date_to:
            query["date"]["$lte"] = date_to

    cursor = db.expenses.find(query).sort(sort_by, sort_order).skip(skip).limit(limit)
    expenses = await cursor.to_list(length=limit)

    total = await db.expenses.count_documents(query)
    return expenses, total


async def get_expense_by_id(expense_id: str, user_id: str):
    db = get_database()
    return await db.expenses.find_one({
        "_id": ObjectId(expense_id),
        "user_id": user_id
    })


async def update_expense(expense_id: str, user_id: str, update_data: dict):
    db = get_database()
    result = await db.expenses.update_one(
        {"_id": ObjectId(expense_id), "user_id": user_id},
        {"$set": update_data}
    )
    if result.modified_count:
        return await get_expense_by_id(expense_id, user_id)
    return None


async def delete_expense(expense_id: str, user_id: str):
    db = get_database()
    expense = await db.expenses.find_one_and_delete({
        "_id": ObjectId(expense_id),
        "user_id": user_id
    })
    if expense:
        expense["deleted_at"] = datetime.now(timezone.utc).isoformat()
        await db.recycle_bin.insert_one(expense)
        return True
    return False

async def delete_multiple_expenses(expense_ids: list[str], user_id: str):
    db = get_database()
    object_ids = [ObjectId(eid) for eid in expense_ids]
    
    cursor = db.expenses.find({"_id": {"$in": object_ids}, "user_id": user_id})
    expenses = await cursor.to_list(length=len(expense_ids))
    
    if not expenses:
        return 0
        
    for exp in expenses:
        exp["deleted_at"] = datetime.now(timezone.utc).isoformat()
        
    await db.recycle_bin.insert_many(expenses)
    result = await db.expenses.delete_many({"_id": {"$in": object_ids}, "user_id": user_id})
    return result.deleted_count

async def get_recycled_expenses(user_id: str, skip: int = 0, limit: int = 10):
    db = get_database()
    cursor = db.recycle_bin.find({"user_id": user_id}).sort("deleted_at", -1).skip(skip).limit(limit)
    expenses = await cursor.to_list(length=limit)
    total = await db.recycle_bin.count_documents({"user_id": user_id})
    return expenses, total

async def restore_expense(expense_id: str, user_id: str):
    db = get_database()
    expense = await db.recycle_bin.find_one_and_delete({
        "_id": ObjectId(expense_id),
        "user_id": user_id
    })
    if expense:
        # Remove the deleted_at flag before restoring
        expense.pop("deleted_at", None)
        await db.expenses.insert_one(expense)
        return True
    return False

async def permanent_delete_expense(expense_id: str, user_id: str):
    db = get_database()
    result = await db.recycle_bin.delete_one({
        "_id": ObjectId(expense_id),
        "user_id": user_id
    })
    return result.deleted_count > 0


async def aggregate_by_category(user_id: str, month: str = None):
    db = get_database()
    match = {"user_id": user_id}
    if month:
        match["date"] = {"$regex": f"^{month}"}

    pipeline = [
        {"$match": match},
        {"$group": {"_id": "$category", "total": {"$sum": "$amount"}}},
        {"$sort": {"total": -1}}
    ]
    cursor = db.expenses.aggregate(pipeline)
    return await cursor.to_list(length=100)


async def aggregate_monthly(user_id: str, skip: int = 0, limit: int = 6, start_date: str = None, end_date: str = None):
    db = get_database()
    match = {"user_id": user_id}
    if start_date or end_date:
        match["date"] = {}
        if start_date:
            match["date"]["$gte"] = start_date
        if end_date:
            match["date"]["$lte"] = end_date

    pipeline = [
        {"$match": match},
        {"$addFields": {"month": {"$substr": ["$date", 0, 7]}}},
        {"$group": {"_id": "$month", "total": {"$sum": "$amount"}}},
        {"$sort": {"_id": -1}},
        {"$skip": skip},
        {"$limit": limit}
    ]
    cursor = db.expenses.aggregate(pipeline)
    return await cursor.to_list(length=limit)


async def get_total_expenses(user_id: str, month: str = None):
    db = get_database()
    match_month = {"user_id": user_id}
    if month:
        match_month["date"] = {"$regex": f"^{month}"}

    pipeline = [
        {"$match": match_month},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]
    cursor = db.expenses.aggregate(pipeline)
    result = await cursor.to_list(length=1)
    return result[0]["total"] if result else 0
