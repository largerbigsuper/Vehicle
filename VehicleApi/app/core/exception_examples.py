"""异常处理使用示例"""

from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from .exceptions import (
    ValidationException, AuthenticationException, PermissionException,
    ResourceNotFoundException, BusinessException, DatabaseException
)
from .error_codes import ErrorCode
from ..models.user import User
from ..models.vehicle_model import VehicleModel

class UserService:
    """用户服务异常处理示例"""
    
    @staticmethod
    async def get_user_by_id(db: AsyncSession, user_id: int) -> User:
        """根据ID获取用户，不存在时抛出异常"""
        # 模拟数据库查询
        user = None  # await db.get(User, user_id)
        
        if not user:
            raise ResourceNotFoundException("用户", user_id)
        
        return user
    
    @staticmethod
    async def create_user(db: AsyncSession, email: str, password: str) -> User:
        """创建用户，邮箱已存在时抛出异常"""
        # 检查邮箱是否已存在
        existing_user = None  # await db.query(User).filter(User.email == email).first()
        
        if existing_user:
            raise BusinessException(
                ErrorCode.USER_ALREADY_EXISTS,
                f"邮箱 {email} 已被注册"
            )
        
        # 验证密码强度
        if len(password) < 8:
            raise ValidationException(
                "密码验证失败",
                {"password": "密码长度至少8位"}
            )
        
        # 创建用户逻辑...
        return User()
    
    @staticmethod
    async def authenticate_user(email: str, password: str) -> User:
        """用户认证，失败时抛出异常"""
        # 模拟认证逻辑
        user = None  # await get_user_by_email(email)
        
        if not user:
            raise AuthenticationException("用户名或密码错误")
        
        # 验证密码
        if not verify_password(password, user.password_hash):
            raise AuthenticationException("用户名或密码错误")
        
        return user

class VehicleService:
    """车型服务异常处理示例"""
    
    @staticmethod
    async def get_vehicle_details(db: AsyncSession, vehicle_id: int) -> VehicleModel:
        """获取车型详情"""
        try:
            vehicle = None  # await db.get(VehicleModel, vehicle_id)
            
            if not vehicle:
                raise ResourceNotFoundException("车型", vehicle_id)
            
            if vehicle.is_deleted:
                raise BusinessException(
                    ErrorCode.VEHICLE_NOT_FOUND,
                    "车型已被删除"
                )
            
            return vehicle
            
        except Exception as e:
            if isinstance(e, (ResourceNotFoundException, BusinessException)):
                raise
            
            # 数据库异常
            raise DatabaseException(f"查询车型失败: {str(e)}")
    
    @staticmethod
    async def update_vehicle_price(
        db: AsyncSession, 
        vehicle_id: int, 
        new_price: str,
        user_id: int
    ) -> VehicleModel:
        """更新车型价格"""
        # 权限检查
        if not await check_admin_permission(user_id):
            raise PermissionException("只有管理员可以修改车型价格")
        
        # 获取车型
        vehicle = await VehicleService.get_vehicle_details(db, vehicle_id)
        
        # 验证价格格式
        if not validate_price_format(new_price):
            raise ValidationException(
                "价格格式错误",
                {"price_range": "价格格式应为: 最低价-最高价"}
            )
        
        # 更新价格
        vehicle.price_range = new_price
        return vehicle

class AuthService:
    """认证服务异常处理示例"""
    
    @staticmethod
    async def verify_token(token: str) -> dict:
        """验证JWT令牌"""
        try:
            # 解析令牌
            payload = decode_jwt_token(token)
            
            if not payload:
                raise AuthenticationException("无效令牌")
            
            # 检查令牌是否过期
            if is_token_expired(payload):
                raise BusinessException(
                    ErrorCode.TOKEN_EXPIRED,
                    "令牌已过期，请重新登录"
                )
            
            return payload
            
        except Exception as e:
            if isinstance(e, (AuthenticationException, BusinessException)):
                raise
            
            raise AuthenticationException("令牌验证失败")
    
    @staticmethod
    async def check_permission(user_id: int, resource: str, action: str) -> bool:
        """检查用户权限"""
        # 获取用户权限
        permissions = await get_user_permissions(user_id)
        
        if not permissions:
            raise PermissionException("用户权限不足")
        
        required_permission = f"{resource}:{action}"
        
        if required_permission not in permissions:
            raise PermissionException(
                f"缺少权限: {required_permission}"
            )
        
        return True

# 辅助函数（示例）
def verify_password(password: str, password_hash: str) -> bool:
    """验证密码"""
    return True  # 示例实现

def validate_price_format(price: str) -> bool:
    """验证价格格式"""
    return "-" in price and len(price.split("-")) == 2

async def check_admin_permission(user_id: int) -> bool:
    """检查管理员权限"""
    return True  # 示例实现

def decode_jwt_token(token: str) -> Optional[dict]:
    """解析JWT令牌"""
    return {"user_id": 1}  # 示例实现

def is_token_expired(payload: dict) -> bool:
    """检查令牌是否过期"""
    return False  # 示例实现

async def get_user_permissions(user_id: int) -> list:
    """获取用户权限列表"""
    return ["vehicle:read", "vehicle:write"]  # 示例实现