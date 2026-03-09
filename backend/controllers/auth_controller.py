from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
from jose import JWTError, jwt
from fastapi import HTTPException, status

from config.settings import JWT_SECRET, JWT_ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
from models.user_model import find_user_by_email, create_user, store_user_token, update_user_profile
from schemas.auth_schemas import UserSignup, UserLogin, UserUpdate
from models.category_model import seed_user_categories
from bson import ObjectId

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    """Generate a JWT string. Expiration is now purely handled via the database."""
    to_encode = data.copy()
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def signup(data: UserSignup):
    existing = await find_user_by_email(data.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    user_data = {
        "name": data.name,
        "email": data.email,
        "password": hash_password(data.password),
        "currency": "USD",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    user = await create_user(user_data)
    
    # Seed individual default categories for this user
    await seed_user_categories(str(user["_id"]))
    
    expire_time = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    token = create_access_token({"sub": str(user["_id"]), "email": user["email"]})
    await store_user_token(str(user["_id"]), token, expire_time.isoformat())

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": str(user["_id"]), "name": user["name"], "email": user["email"], "currency": user.get("currency", "INR")}
    }


async def login(data: UserLogin):
    user = await find_user_by_email(data.email)
    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    expire_time = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    token = create_access_token({"sub": str(user["_id"]), "email": user["email"]})
    await store_user_token(str(user["_id"]), token, expire_time.isoformat())

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": str(user["_id"]), "name": user["name"], "email": user["email"], "currency": user.get("currency", "INR")}
    }


async def update_profile(user_id: str, data: UserUpdate, current_user_doc: dict):
    update_data = {}
    
    if data.name and data.name.strip() != "":
        update_data["name"] = data.name.strip()
        
    if data.currency and data.currency.strip() in ["INR", "USD", "EURO"]:
        update_data["currency"] = data.currency.strip()
        
    if data.new_password:
        if not data.current_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is required to set a new password"
            )
        if not verify_password(data.current_password, current_user_doc["password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect current password"
            )
        update_data["password"] = hash_password(data.new_password)
        
    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid fields provided to update"
        )
        
    result = await update_user_profile(user_id, update_data)
    if result.modified_count == 0 and result.matched_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
    # Return updated user subset
    return {
        "id": user_id,
        "name": update_data.get("name", current_user_doc.get("name")),
        "email": current_user_doc["email"],
        "currency": update_data.get("currency", current_user_doc.get("currency", "USD"))
    }
