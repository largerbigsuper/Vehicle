from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class RoleBase(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    name: str
    display_name: str
    description: Optional[str] = None

class RoleCreate(RoleBase):
    is_active: Optional[bool] = True
    is_system: Optional[bool] = False

class RoleUpdate(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    name: Optional[str] = None
    display_name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class RoleResponse(RoleBase):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: int
    is_active: bool
    is_system: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

class RolesResponse(BaseModel):
    """角色列表响应"""
    roles: list[str]