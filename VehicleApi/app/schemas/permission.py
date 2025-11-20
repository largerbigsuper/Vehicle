# 标准库
from typing import Optional
from datetime import datetime

# 第三方库
from pydantic import BaseModel, ConfigDict

class PermissionBase(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    code: str
    name: str
    resource: str
    action: str
    description: Optional[str] = None

class PermissionCreate(PermissionBase):
    pass

class PermissionUpdate(BaseModel):
    model_config = ConfigDict(protected_namespaces=())
    
    code: Optional[str] = None
    name: Optional[str] = None
    resource: Optional[str] = None
    action: Optional[str] = None
    description: Optional[str] = None

class PermissionResponse(PermissionBase):
    model_config = ConfigDict(from_attributes=True, protected_namespaces=())
    
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

class PermissionsResponse(BaseModel):
    """权限列表响应"""
    permissions: list[PermissionResponse]

class ResourcesResponse(BaseModel):
    """资源列表响应"""
    resources: list[str]

class ActionsResponse(BaseModel):
    """操作列表响应"""
    actions: list[str]