# 标准库
from typing import Optional, List
from datetime import datetime

# 第三方库
from pydantic import BaseModel, EmailStr, ConfigDict

class UserBase(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    username: str
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

class UserCreate(UserBase):
    password: str
    is_active: Optional[bool] = True
    roles: Optional[List[str]] = []

class UserUpdate(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    username: Optional[str] = None
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None

class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: int
    is_active: bool
    is_verified: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    last_login_date: Optional[datetime] = None
    roles: Optional[List[str]] = []

class UserListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: int
    username: str
    email: Optional[str] = None
    is_active: bool
    created_at: datetime
    roles: Optional[List[str]] = []

class UserProfileUpdate(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None

class UserStatusUpdate(BaseModel):
    status: str  # 'active' or 'inactive'