from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
import sys, os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend.auth import get_password_hash, verify_password, create_access_token, get_current_user
from backend.database import get_collection

router = APIRouter()

class UserSignup(BaseModel):
    username: str
    email: str
    password: str
    full_name: Optional[str] = ""

class UserLogin(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict

# In-memory store for demo when MongoDB unavailable
demo_users = {}

@router.post("/signup", response_model=TokenResponse)
async def signup(user_data: UserSignup):
    collection = await get_collection("users")
    
    if collection is not None:
        existing = await collection.find_one({"email": user_data.email})
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        user_doc = {
            "username": user_data.username,
            "email": user_data.email,
            "full_name": user_data.full_name,
            "hashed_password": get_password_hash(user_data.password),
            "created_at": datetime.utcnow(),
            "scan_count": 0
        }
        result = await collection.insert_one(user_doc)
        user_id = str(result.inserted_id)
    else:
        # Demo mode
        if user_data.email in demo_users:
            raise HTTPException(status_code=400, detail="Email already registered")
        user_id = f"demo_{len(demo_users)+1}"
        demo_users[user_data.email] = {
            "id": user_id,
            "username": user_data.username,
            "email": user_data.email,
            "hashed_password": get_password_hash(user_data.password),
            "full_name": user_data.full_name
        }
    
    token = create_access_token({"sub": user_id, "email": user_data.email, "username": user_data.username})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user_id, "email": user_data.email, "username": user_data.username, "full_name": user_data.full_name}
    }

@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    collection = await get_collection("users")
    
    if collection is not None:
        user = await collection.find_one({"email": credentials.email})
        if not user or not verify_password(credentials.password, user["hashed_password"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        user_id = str(user["_id"])
        username = user["username"]
        full_name = user.get("full_name", "")
    else:
        # Demo mode
        user = demo_users.get(credentials.email)
        if not user or not verify_password(credentials.password, user["hashed_password"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        user_id = user["id"]
        username = user["username"]
        full_name = user.get("full_name", "")
    
    token = create_access_token({"sub": user_id, "email": credentials.email, "username": username})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user_id, "email": credentials.email, "username": username, "full_name": full_name}
    }

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user
