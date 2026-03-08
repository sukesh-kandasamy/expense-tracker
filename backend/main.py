from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from routers.auth_router import router as auth_router
from routers.expense_router import router as expense_router
from routers.category_router import router as category_router
from routers.budget_router import router as budget_router
from routers.dashboard_router import router as dashboard_router
from routers.chatbot_router import router as chatbot_router
from controllers.category_controller import initialize_defaults
from models.user_model import ensure_indexes


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: seed default categories & create indexes
    await initialize_defaults()
    await ensure_indexes()
    yield


app = FastAPI(
    title="Expense Tracker API",
    description="A full-featured expense tracking backend",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(expense_router)
app.include_router(category_router)
app.include_router(budget_router)
app.include_router(dashboard_router)
app.include_router(chatbot_router)

@app.get("/")
async def root():
    return {"message": "Expense Tracker API is running"}


def main():
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

if __name__ == "__main__":
    main()