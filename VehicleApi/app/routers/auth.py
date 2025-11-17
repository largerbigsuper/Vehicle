from typing import List
from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession
from ..database import get_async_db
from ..core.auth.decorators import get_current_active_user, require_permission
from ..core.response_wrapper import api_response
from ..core.auth.validators import RegisterRequest, LoginRequest, ChangePasswordRequest
from ..services.auth import get_auth_service
from ..models import User
from ..schemas.auth import (
    LoginResponse, RefreshTokenRequest, UserSessionResponse, 
    LoginLogResponse, UserPermissionsResponse, PasswordStrengthResponse,
    PasswordValidationRequest, TokenResponse, UserInfo
)
from ..schemas.responses import SuccessResponse, CountResponse
from ..schemas.user import UserResponse

router = APIRouter(prefix="/auth")

@router.post("/register", response_model=SuccessResponse[UserResponse])
@api_response("注册成功")
async def register(
    user_data: RegisterRequest,
    request: Request,
    db: AsyncSession = Depends(get_async_db)
):
    """用户注册"""
    client_ip = getattr(request.state, 'client_ip', request.client.host)
    user_agent = request.headers.get('user-agent', '')
    
    auth_service = get_auth_service(db)
    result = await auth_service.register_user(user_data, client_ip, user_agent)
    user = result["user"]
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
        "roles": [role.name for role in user.roles] if user.roles else []
    }

@router.post("/login", response_model=SuccessResponse[LoginResponse])
@api_response("登录成功")
async def login(
    login_data: LoginRequest,
    request: Request,
    db: AsyncSession = Depends(get_async_db)
):
    """用户登录"""
    client_ip = getattr(request.state, 'client_ip', request.client.host)
    user_agent = request.headers.get('user-agent', '')
    
    auth_service = get_auth_service(db)
    result = await auth_service.login_user(login_data, client_ip, user_agent)
    
    return LoginResponse(
        access_token=result["tokens"]["access_token"],
        refresh_token=result["tokens"]["refresh_token"],
        token_type="bearer",
        expires_in=result["tokens"]["expires_in"],
        user_info=UserInfo(
            user_id=result["user"].id,
            username=result["user"].username,
            email=result["user"].email
        )
    ).model_dump()

@router.post("/refresh", response_model=SuccessResponse[TokenResponse])
@api_response("令牌刷新成功")
async def refresh_token(
    request: Request,
    refresh_data: RefreshTokenRequest,
    db: AsyncSession = Depends(get_async_db)
):
    """刷新访问令牌"""
    auth_service = get_auth_service(db)
    tokens = await auth_service.refresh_token(refresh_data.refresh_token)
    return TokenResponse(**tokens).model_dump()

@router.post("/logout", response_model=SuccessResponse[None])
@api_response("登出成功")
async def logout(
    request: Request,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_async_db)
):
    """用户登出"""
    session_id = getattr(request.state, 'session_id', None)
    auth_service = get_auth_service(db)
    await auth_service.logout_user(session_id, current_user.id)
    return None

@router.post("/logout-all", response_model=SuccessResponse[CountResponse])
@api_response("登出所有会话成功")
async def logout_all(
    request: Request,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_async_db)
):
    """登出所有会话"""
    current_session_id = getattr(request.state, 'session_id', None)
    
    auth_service = get_auth_service(db)
    result = await auth_service.logout_all_sessions(
        current_user.id, 
        except_session_id=current_session_id
    )
    
    return CountResponse(count=result["count"]).model_dump()

@router.post("/change-password", response_model=SuccessResponse[None])
@api_response("密码修改成功，请重新登录")
async def change_password(
    password_data: ChangePasswordRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_async_db)
):
    """修改密码"""
    auth_service = get_auth_service(db)
    await auth_service.change_password(
        current_user.id,
        password_data.old_password,
        password_data.new_password
    )
    return None

@router.get("/me", response_model=SuccessResponse[UserResponse])
@api_response("获取用户信息成功")
async def get_current_user_info(
    request: Request,
    current_user: User = Depends(get_current_active_user)
):
    """获取当前用户信息"""
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "is_active": current_user.is_active,
        "is_verified": current_user.is_verified,
        "created_at": current_user.created_at,
        "updated_at": current_user.updated_at,
        "roles": [role.name for role in current_user.roles] if current_user.roles else []
    }

@router.get("/sessions", response_model=SuccessResponse[List[UserSessionResponse]])
@api_response("获取会话列表成功")
async def get_user_sessions(
    request: Request,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_async_db)
):
    """获取用户会话列表"""
    auth_service = get_auth_service(db)
    sessions = await auth_service.get_user_sessions(current_user.id)
    return [UserSessionResponse.model_validate(session).model_dump() for session in sessions]

@router.get("/login-history", response_model=SuccessResponse[List[LoginLogResponse]])
@api_response("获取登录历史成功")
async def get_login_history(
    request: Request,
    limit: int = 50,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_async_db)
):
    """获取登录历史"""
    auth_service = get_auth_service(db)
    history = await auth_service.get_login_history(current_user.id, limit)
    return [LoginLogResponse.model_validate(log).model_dump() for log in history]

@router.get("/permissions", response_model=SuccessResponse[UserPermissionsResponse])
@api_response("获取用户权限成功")
async def get_user_permissions(
    request: Request,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_async_db)
):
    """获取用户权限"""
    auth_service = get_auth_service(db)
    permissions = await auth_service.get_user_permissions(current_user.id)
    return UserPermissionsResponse(**permissions).model_dump()

@router.post("/validate-password", response_model=SuccessResponse[PasswordStrengthResponse])
@api_response("密码强度验证成功")
async def validate_password_strength(
    request: Request,
    password_data: PasswordValidationRequest,
    db: AsyncSession = Depends(get_async_db)
):
    """验证密码强度"""
    auth_service = get_auth_service(db)
    result = await auth_service.validate_password_strength(password_data.password)
    
    return PasswordStrengthResponse(
        score=result["score"],
        strength=result["strength"],
        suggestions=result["errors"]
    ).model_dump()

# 管理员接口
@router.post("/admin/assign-role", response_model=SuccessResponse[None])
@api_response("角色分配成功")
async def assign_role(
    request: Request,
    user_id: int,
    role_name: str,
    current_user: User = Depends(require_permission(["user:manage"])),
    db: AsyncSession = Depends(get_async_db)
):
    """分配角色（管理员）"""
    auth_service = get_auth_service(db)
    await auth_service.assign_role(user_id, role_name)
    return None

@router.delete("/admin/remove-role", response_model=SuccessResponse[None])
@api_response("角色移除成功")
async def remove_role(
    request: Request,
    user_id: int,
    role_name: str,
    current_user: User = Depends(require_permission(["user:manage"])),
    db: AsyncSession = Depends(get_async_db)
):
    """移除角色（管理员）"""
    auth_service = get_auth_service(db)
    await auth_service.remove_role(user_id, role_name)
    return None