# 标准库
from typing import Optional, Dict, Any, List
from datetime import datetime, timedelta

# 第三方库
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

# 本地应用
from .base import BusinessService
from ..models.user import User
from ..models.role import Role
from ..models.permission import Permission
from ..models.login_log import LoginLog
from ..models.user_session import UserSession
from ..core.auth.jwt_handler import jwt_handler
from ..core.auth.session import SessionManager
from ..core.auth.rbac import RBACManager
from ..core.auth.validators import AuthValidator, LoginRequest, RegisterRequest
from ..core.exceptions import AuthenticationError, ValidationError
from ..core.logging import get_logger

logger = get_logger(__name__)

class AuthService(BusinessService[User]):
    """认证服务"""
    
    def __init__(self, db: AsyncSession):
        super().__init__(db)
        self.session_manager = SessionManager(db)
        self.rbac_manager = RBACManager(db)
    
    def get_repository(self):
        """AuthService不使用标准仓储模式"""
        return None
    
    async def register_user(
        self, 
        user_data: RegisterRequest,
        ip_address: str,
        user_agent: str = None
    ) -> Dict[str, Any]:
        """用户注册"""
        try:
            # 检查用户名是否已存在
            result = await self.db.execute(
                select(User).where(User.username == user_data.username)
            )
            existing_user = result.scalar_one_or_none()
            
            if existing_user:
                raise ValidationError("用户名已存在")
            
            # 检查邮箱是否已存在
            result = await self.db.execute(
                select(User).where(User.email == user_data.email)
            )
            existing_email = result.scalar_one_or_none()
            
            if existing_email:
                raise ValidationError("邮箱已被注册")
            
            # 创建用户
            hashed_password = jwt_handler.get_password_hash(user_data.password)
            user = User(
                username=user_data.username,
                email=user_data.email,
                phone=user_data.phone,
                password_hash=hashed_password,
                is_active=True,
                is_verified=False
            )
            
            self.db.add(user)
            await self.db.flush()  # 获取用户ID
            
            # 分配默认角色
            result = await self.db.execute(
                select(Role).where(Role.name == "user")
            )
            default_role = result.scalar_one_or_none()
            if default_role:
                # 使用SQL直接插入关联表，避免懒加载
                from ..models.role import user_roles
                await self.db.execute(
                    user_roles.insert().values(user_id=user.id, role_id=default_role.id)
                )
            
            await self.db.commit()
            
            # 重新查询用户以获取完整的关系数据
            result = await self.db.execute(
                select(User).options(
                    selectinload(User.roles)
                ).where(User.id == user.id)
            )
            user = result.scalar_one()
            
            # 记录注册日志
            await self.session_manager.log_login_attempt(
                username=user.username,
                ip_address=ip_address,
                user_agent=user_agent,
                is_success=True,
                user_id=user.id
            )
            
            logger.info(f"User registered successfully: {user.username}")
            
            return {
                "user": user,
                "message": "注册成功"
            }
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Registration failed: {str(e)}")
            raise
    
    async def login_user(
        self,
        login_data: LoginRequest,
        ip_address: str,
        user_agent: str = None,
        location: str = None
    ) -> Dict[str, Any]:
        """用户登录"""
        try:
            # 获取最近的登录尝试记录
            result = await self.db.execute(
                select(LoginLog).where(
                    LoginLog.username == login_data.username,
                    LoginLog.login_time > datetime.utcnow() - timedelta(minutes=15)
                )
            )
            recent_attempts = result.scalars().all()
            
            # 验证登录尝试
            attempt_validation = AuthValidator.validate_login_attempt(
                ip_address, login_data.username, recent_attempts
            )
            
            if not attempt_validation["is_allowed"]:
                raise AuthenticationError("; ".join(attempt_validation["errors"]))
            
            # 查找用户并预加载角色权限
            result = await self.db.execute(
                select(User).options(
                    selectinload(User.roles).selectinload(Role.permissions)
                ).where(User.username == login_data.username)
            )
            user = result.scalar_one_or_none()
            
            # 验证用户和密码
            if not user or not jwt_handler.verify_password(login_data.password, user.password_hash):
                # 记录失败日志
                await self.session_manager.log_login_attempt(
                    username=login_data.username,
                    ip_address=ip_address,
                    user_agent=user_agent,
                    is_success=False,
                    failure_reason="用户名或密码错误",
                    user_id=user.id if user else None
                )
                raise AuthenticationError("用户名或密码错误")
            
            # 检查用户状态
            if not user.is_active:
                await self.session_manager.log_login_attempt(
                    username=login_data.username,
                    ip_address=ip_address,
                    user_agent=user_agent,
                    is_success=False,
                    failure_reason="用户已被禁用",
                    user_id=user.id
                )
                raise AuthenticationError("用户已被禁用")
            
            # 检测可疑登录
            is_suspicious = await self.session_manager.detect_suspicious_login(
                user.id, ip_address, location
            )
            
            if is_suspicious:
                logger.warning(f"Suspicious login detected for user {user.username} from {ip_address}")
                # 这里可以添加额外的安全措施，如发送邮件通知
            
            # 创建会话
            session_result = await self.session_manager.create_session(
                user=user,
                ip_address=ip_address,
                user_agent=user_agent,
                device_name=login_data.device_name,
                location=location
            )
            
            # 记录成功登录日志
            await self.session_manager.log_login_attempt(
                username=user.username,
                ip_address=ip_address,
                user_agent=user_agent,
                is_success=True,
                user_id=user.id,
                session_id=session_result["session_id"]
            )
            
            logger.info(f"User logged in successfully: {user.username}")
            
            return {
                "user": user,
                "tokens": session_result["tokens"],
                "session_id": session_result["session_id"],
                "expires_at": session_result["expires_at"],
                "is_suspicious": is_suspicious
            }
            
        except Exception as e:
            logger.error(f"Login failed: {str(e)}")
            raise
    
    async def refresh_token(self, refresh_token: str) -> Dict[str, Any]:
        """刷新访问令牌"""
        try:
            result = await self.session_manager.refresh_session(refresh_token)
            if not result:
                raise AuthenticationError("无效的刷新令牌")
            
            logger.info(f"Token refreshed for user: {result['user'].username}")
            
            return result["tokens"]
            
        except Exception as e:
            logger.error(f"Token refresh failed: {str(e)}")
            raise
    
    async def logout_user(self, session_id: str, user_id: int) -> Dict[str, Any]:
        """用户登出"""
        try:
            success = await self.session_manager.logout_session(session_id)
            if success:
                logger.info(f"User logged out: session_id={session_id}")
                return {"message": "登出成功"}
            else:
                raise AuthenticationError("会话不存在或已过期")
                
        except Exception as e:
            logger.error(f"Logout failed: {str(e)}")
            raise
    
    async def logout_all_sessions(self, user_id: int, except_session_id: str = None) -> Dict[str, Any]:
        """登出所有会话"""
        try:
            count = await self.session_manager.logout_all_sessions(user_id, except_session_id)
            logger.info(f"Logged out {count} sessions for user_id={user_id}")
            
            return {
                "message": f"已登出 {count} 个会话",
                "count": count
            }
            
        except Exception as e:
            logger.error(f"Logout all sessions failed: {str(e)}")
            raise
    
    async def change_password(
        self, 
        user_id: int, 
        old_password: str, 
        new_password: str
    ) -> Dict[str, Any]:
        """修改密码"""
        try:
            result = await self.db.execute(
                select(User).where(User.id == user_id)
            )
            user = result.scalar_one_or_none()
            if not user:
                raise AuthenticationError("用户不存在")
            
            # 验证原密码
            if not jwt_handler.verify_password(old_password, user.password_hash):
                raise AuthenticationError("原密码错误")
            
            # 验证新密码强度
            password_validation = AuthValidator.validate_password(new_password)
            if not password_validation["is_valid"]:
                raise ValidationError("; ".join(password_validation["errors"]))
            
            # 更新密码
            user.password_hash = jwt_handler.get_password_hash(new_password)
            await self.db.commit()
            
            # 登出所有其他会话
            await self.session_manager.logout_all_sessions(user_id)
            
            logger.info(f"Password changed for user: {user.username}")
            
            return {"message": "密码修改成功，请重新登录"}
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Change password failed: {str(e)}")
            raise
    
    async def get_user_sessions(self, user_id: int) -> List[UserSession]:
        """获取用户会话列表"""
        return await self.session_manager.get_user_sessions(user_id)
    
    async def get_login_history(self, user_id: int, limit: int = 50) -> List[LoginLog]:
        """获取登录历史"""
        return await self.session_manager.get_login_history(user_id, limit)
    
    async def get_user_permissions(self, user_id: int) -> Dict[str, Any]:
        """获取用户权限"""
        roles = await self.rbac_manager.get_user_roles(user_id)
        permissions = await self.rbac_manager.get_user_permissions(user_id)
        
        return {
            "roles": roles,
            "permissions": permissions
        }
    
    async def check_permission(self, user_id: int, permission_code: str) -> bool:
        """检查用户权限"""
        return await self.rbac_manager.check_permission(user_id, permission_code)
    
    async def assign_role(self, user_id: int, role_name: str) -> Dict[str, Any]:
        """分配角色"""
        try:
            success = await self.rbac_manager.assign_role(user_id, role_name)
            if success:
                logger.info(f"Role {role_name} assigned to user_id={user_id}")
                return {"message": f"角色 {role_name} 分配成功"}
            else:
                raise ValidationError("角色分配失败，请检查用户和角色是否存在")
                
        except Exception as e:
            logger.error(f"Assign role failed: {str(e)}")
            raise
    
    async def remove_role(self, user_id: int, role_name: str) -> Dict[str, Any]:
        """移除角色"""
        try:
            success = await self.rbac_manager.remove_role(user_id, role_name)
            if success:
                logger.info(f"Role {role_name} removed from user_id={user_id}")
                return {"message": f"角色 {role_name} 移除成功"}
            else:
                raise ValidationError("角色移除失败")
                
        except Exception as e:
            logger.error(f"Remove role failed: {str(e)}")
            raise
    
    async def validate_password_strength(self, password: str) -> Dict[str, Any]:
        """验证密码强度"""
        return AuthValidator.validate_password(password)

def get_auth_service(db: AsyncSession) -> AuthService:
    """获取认证服务实例"""
    return AuthService(db)