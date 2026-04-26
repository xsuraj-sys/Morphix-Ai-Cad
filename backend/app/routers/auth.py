from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.user import UserRecord
from datetime import datetime, timedelta, timezone
from typing import Optional
import os

# ── JWT & password hashing ────────────────────────────────────────────────────
from jose import JWTError, jwt
from passlib.context import CryptContext
from google.oauth2 import id_token
from google.auth.transport import requests

SECRET_KEY = os.getenv("SECRET_KEY", "MORPHIX_AI_SECRET_KEY_CHANGE_IN_PROD_2024")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

router = APIRouter()


# ── Schemas ───────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class GoogleLoginRequest(BaseModel):
    token: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict

class MeResponse(BaseModel):
    id: str
    email: str
    name: Optional[str]
    provider: str
    created_at: str


# ── Helpers ───────────────────────────────────────────────────────────────────

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_user_from_token(token: str, db: Session) -> UserRecord:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(UserRecord).filter(UserRecord.id == user_id).first()
    if user is None:
        raise credentials_exception
    return user


def user_to_dict(user: UserRecord) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name or user.email.split("@")[0],
        "provider": user.provider,
        "created_at": user.created_at.isoformat(),
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/auth/register", response_model=TokenResponse)
async def register(req: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new user with email + password."""
    existing = db.query(UserRecord).filter(UserRecord.email == req.email.lower()).first()
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    new_user = UserRecord(
        email=req.email.lower(),
        hashed_password=hash_password(req.password),
        name=req.name or req.email.split("@")[0],
        provider="email",
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({"sub": new_user.id})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=user_to_dict(new_user),
    )


@router.post("/auth/login", response_model=TokenResponse)
async def login(req: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate with email + password."""
    user = db.query(UserRecord).filter(UserRecord.email == req.email.lower()).first()

    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    if not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = create_access_token({"sub": user.id})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=user_to_dict(user),
    )


@router.post("/auth/google", response_model=TokenResponse)
async def google_login(req: GoogleLoginRequest, db: Session = Depends(get_db)):
    """Authenticate with Google Access Token."""
    import requests as http_requests
    try:
        # Validate the access token by fetching user info from Google
        google_response = http_requests.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {req.token}"}
        )
        
        if google_response.status_code != 200:
            raise ValueError(f"Google APIs returned {google_response.status_code}")
            
        user_info = google_response.json()
        
        email = user_info["email"]
        name = user_info.get("name")
        
        # Check if user exists
        user = db.query(UserRecord).filter(UserRecord.email == email.lower()).first()
        
        if not user:
            # Create user if it doesn't exist
            user = UserRecord(
                email=email.lower(),
                name=name or email.split("@")[0],
                provider="google",
                hashed_password=None # No password for OAuth users
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        
        # Issue JWT
        token = create_access_token({"sub": user.id})
        return TokenResponse(
            access_token=token,
            token_type="bearer",
            user=user_to_dict(user),
        )
            
    except ValueError as e:
        # Invalid token
        raise HTTPException(status_code=401, detail=f"Invalid Google token: {str(e)}")


@router.get("/auth/me")
async def get_me(token: str, db: Session = Depends(get_db)):
    """Return the profile of the currently authenticated user."""
    user = get_user_from_token(token, db)
    return user_to_dict(user)


@router.delete("/auth/account")
async def delete_account(token: str, db: Session = Depends(get_db)):
    """Delete the authenticated user's account."""
    user = get_user_from_token(token, db)
    db.delete(user)
    db.commit()
    return {"status": "success", "message": "Account deleted."}
