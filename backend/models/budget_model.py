from bson import ObjectId
from database.connection import get_database


async def create_or_update_budget(budget_data: dict):
    db = get_database()
    existing = await db.budgets.find_one({
        "user_id": budget_data["user_id"],
        "month": budget_data["month"],
        "category": budget_data["category"]
    })

    if existing:
        await db.budgets.update_one(
            {"_id": existing["_id"]},
            {"$set": {"limit": budget_data["limit"]}}
        )
        existing["limit"] = budget_data["limit"]
        return existing
    else:
        result = await db.budgets.insert_one(budget_data)
        budget_data["_id"] = result.inserted_id
        return budget_data


async def get_budgets(user_id: str, month: str = None):
    db = get_database()
    query = {"user_id": user_id}
    if month:
        query["month"] = month
    cursor = db.budgets.find(query)
    return await cursor.to_list(length=100)


async def delete_budget(budget_id: str, user_id: str):
    db = get_database()
    result = await db.budgets.delete_one({
        "_id": ObjectId(budget_id),
        "user_id": user_id
    })
    return result.deleted_count > 0


async def get_budget_with_spent(user_id: str, month: str):
    """Get all budgets for a month with actual spending calculated."""
    db = get_database()
    budgets = await get_budgets(user_id, month)

    results = []
    for budget in budgets:
        match = {"user_id": user_id, "date": {"$regex": f"^{month}"}}
        if budget["category"] != "overall":
            match["category"] = budget["category"]

        pipeline = [
            {"$match": match},
            {"$group": {"_id": None, "spent": {"$sum": "$amount"}}}
        ]
        cursor = db.expenses.aggregate(pipeline)
        agg = await cursor.to_list(length=1)
        spent = agg[0]["spent"] if agg else 0

        results.append({
            "_id": str(budget["_id"]),
            "category": budget["category"],
            "month": budget["month"],
            "limit": budget["limit"],
            "spent": spent,
            "percentage": round((spent / budget["limit"]) * 100, 1) if budget["limit"] > 0 else 0
        })

    return results
