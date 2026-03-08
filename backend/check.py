import asyncio
from database.connection import get_database

async def check():
    db = get_database()
    cats = await db.categories.find().to_list(100)
    for c in cats:
        print(c)

if __name__ == "__main__":
    asyncio.run(check())
