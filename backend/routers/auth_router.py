from fastapi import APIRouter, Depends
from schemas.auth_schemas import UserSignup, UserLogin, UserUpdate
from controllers.auth_controller import signup, login, update_profile
from middleware.auth_middleware import get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/signup")
async def signup_route(data: UserSignup):
    return await signup(data)


@router.post("/login")
async def login_route(data: UserLogin):
    return await login(data)


@router.put("/profile")
async def update_profile_route(
    data: UserUpdate,
    current_user: dict = Depends(get_current_user)
):
    # Pass the entire current_user dict so the controller has the active password check
    return await update_profile(current_user["id"], data, current_user)
