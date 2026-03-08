from fastapi import APIRouter
from schemas.auth_schemas import UserSignup, UserLogin
from controllers.auth_controller import signup, login

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/signup")
async def signup_route(data: UserSignup):
    return await signup(data)


@router.post("/login")
async def login_route(data: UserLogin):
    return await login(data)
