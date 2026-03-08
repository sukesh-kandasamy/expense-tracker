from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from models.user_model import find_user_by_token
from datetime import datetime, timezone

security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> dict:
    """Extract token from Authorization header, validate against database and check expiry."""
    token = credentials.credentials
    
    db_user = await find_user_by_token(token)
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session has expired or token is invalid. Please log in again."
        )

    # Check if token is expired in the database
    expires_at = datetime.fromisoformat(db_user["token_expires_at"])
    if datetime.now(timezone.utc) > expires_at:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session has expired. Please log in again."
        )

    return {
        "id": str(db_user["_id"]), 
        "email": db_user["email"],
        "name": db_user.get("name", "User")
    }
