from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

# 认证请求模型
class LoginRequest(BaseModel):
    """登录请求"""
    username: str = Field(..., min_length=3, max_length=50, description="用户名")
    password: str = Field(..., min_length=6, description="密码")
    device_name: Optional[str] = Field(None, max_length=100, description="设备名称")
    remember_me: bool = Field(False, description="记住登录状态")

class RefreshTokenRequest(BaseModel):
    """刷新令牌请求"""
    refresh_token: str = Field(..., description="刷新令牌")

class ChangePasswordRequest(BaseModel):
    """修改密码请求"""
    old_password: str = Field(..., description="原密码")
    new_password: str = Field(..., min_length=8, description="新密码")

class ResetPasswordRequest(BaseModel):
    """重置密码请求"""
    email: str = Field(..., description="邮箱地址")

class ConfirmResetPasswordRequest(BaseModel):
    """确认重置密码请求"""
    token: str = Field(..., description="重置令牌")
    new_password: str = Field(..., min_length=8, description="新密码")

# 认证响应模型
class TokenResponse(BaseModel):
    """令牌响应"""
    access_token: str = Field(..., description="访问令牌")
    refresh_token: str = Field(..., description="刷新令牌")
    token_type: str = Field("bearer", description="令牌类型")
    expires_in: int = Field(..., description="过期时间（秒）")

class UserInfo(BaseModel):
    """用户信息"""
    user_id: int = Field(..., description="用户ID")
    username: str = Field(..., description="用户名")
    email: str = Field(..., description="邮箱")

class LoginResponse(BaseModel):
    """登录响应"""
    access_token: str = Field(..., description="访问令牌")
    refresh_token: str = Field(..., description="刷新令牌")
    token_type: str = Field("bearer", description="令牌类型")
    expires_in: int = Field(..., description="过期时间（秒）")
    user_info: UserInfo = Field(..., description="用户信息")

class RefreshTokenResponse(BaseModel):
    """刷新令牌响应"""
    access_token: str = Field(..., description="新的访问令牌")
    token_type: str = Field("bearer", description="令牌类型")
    expires_in: int = Field(..., description="过期时间（秒）")

# 用户会话模型
class UserSessionResponse(BaseModel):
    """用户会话响应"""
    session_id: str = Field(..., description="会话ID")
    device_name: Optional[str] = Field(None, description="设备名称")
    device_fingerprint: str = Field(..., description="设备指纹")
    ip_address: str = Field(..., description="IP地址")
    location: Optional[str] = Field(None, description="登录地点")
    login_time: datetime = Field(..., description="登录时间")
    last_activity: datetime = Field(..., description="最后活动时间")
    is_current: bool = Field(False, description="是否当前会话")
    
    class Config:
        from_attributes = True

class LoginLogResponse(BaseModel):
    """登录日志响应"""
    log_id: int = Field(..., alias="id", description="日志ID")
    login_time: datetime = Field(..., description="登录时间")
    ip_address: str = Field(..., description="IP地址")
    location: Optional[str] = Field(None, description="登录地点")
    is_success: bool = Field(..., description="是否成功")
    failure_reason: Optional[str] = Field(None, description="失败原因")
    
    class Config:
        from_attributes = True
        populate_by_name = True

# 权限相关模型
class PermissionResponse(BaseModel):
    """权限响应"""
    permission_id: int = Field(..., description="权限ID")
    code: str = Field(..., description="权限代码")
    name: str = Field(..., description="权限名称")
    description: Optional[str] = Field(None, description="权限描述")
    resource: str = Field(..., description="资源类型")
    action: str = Field(..., description="操作类型")
    
    class Config:
        from_attributes = True

class RoleResponse(BaseModel):
    """角色响应"""
    role_id: int = Field(..., description="角色ID")
    name: str = Field(..., description="角色名称")
    display_name: str = Field(..., description="显示名称")
    description: Optional[str] = Field(None, description="角色描述")
    permissions: List[PermissionResponse] = Field(default_factory=list, description="权限列表")
    
    class Config:
        from_attributes = True

class UserPermissionsResponse(BaseModel):
    """用户权限响应"""
    roles: List[str] = Field(default_factory=list, description="角色列表")
    permissions: List[str] = Field(default_factory=list, description="权限列表")

# 管理相关模型
class CreateRoleRequest(BaseModel):
    """创建角色请求"""
    name: str = Field(..., min_length=2, max_length=50, description="角色名称")
    display_name: str = Field(..., min_length=2, max_length=100, description="显示名称")
    description: Optional[str] = Field(None, max_length=500, description="角色描述")
    permission_codes: List[str] = Field(default_factory=list, description="权限代码列表")

class UpdateRoleRequest(BaseModel):
    """更新角色请求"""
    display_name: Optional[str] = Field(None, min_length=2, max_length=100, description="显示名称")
    description: Optional[str] = Field(None, max_length=500, description="角色描述")
    permission_codes: Optional[List[str]] = Field(None, description="权限代码列表")
    is_active: Optional[bool] = Field(None, description="是否启用")

class CreatePermissionRequest(BaseModel):
    """创建权限请求"""
    code: str = Field(..., min_length=3, max_length=100, description="权限代码")
    name: str = Field(..., min_length=2, max_length=100, description="权限名称")
    resource: str = Field(..., min_length=2, max_length=50, description="资源类型")
    action: str = Field(..., min_length=2, max_length=50, description="操作类型")
    description: Optional[str] = Field(None, max_length=500, description="权限描述")

class AssignRoleRequest(BaseModel):
    """分配角色请求"""
    user_id: int = Field(..., description="用户ID")
    role_names: List[str] = Field(..., description="角色名称列表")

class UserStatusRequest(BaseModel):
    """用户状态请求"""
    is_active: bool = Field(..., description="是否启用")

# 安全相关模型
class SecurityEventResponse(BaseModel):
    """安全事件响应"""
    event_type: str = Field(..., description="事件类型")
    description: str = Field(..., description="事件描述")
    ip_address: str = Field(..., description="IP地址")
    user_agent: Optional[str] = Field(None, description="用户代理")
    timestamp: datetime = Field(..., description="事件时间")
    risk_level: str = Field(..., description="风险等级")

class PasswordStrengthResponse(BaseModel):
    """密码强度响应"""
    score: int = Field(..., description="强度评分")
    strength: str = Field(..., description="强度等级")
    suggestions: List[str] = Field(default_factory=list, description="改进建议")

class PasswordValidationRequest(BaseModel):
    """密码验证请求"""
    password: str = Field(..., description="要验证的密码", min_length=1, max_length=128)
    
    model_config = {
        "json_schema_extra": {
            "example": {
                "password": "MyPassword123!"
            }
        }
    }

# 导入用户响应模型（避免循环导入）
from .user import UserResponse

# 更新前向引用
LoginResponse.model_rebuild()