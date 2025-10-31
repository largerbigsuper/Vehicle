from enum import Enum

class ErrorCode(Enum):
    """错误码枚举"""
    
    # 通用错误 (1000-1999)
    SUCCESS = (0, "操作成功")
    INTERNAL_ERROR = (1000, "内部服务器错误")
    INVALID_PARAMETER = (1001, "参数错误")
    UNAUTHORIZED = (1002, "未授权访问")
    FORBIDDEN = (1003, "禁止访问")
    NOT_FOUND = (1004, "资源不存在")
    METHOD_NOT_ALLOWED = (1005, "请求方法不允许")
    VALIDATION_ERROR = (1006, "数据验证失败")
    
    # 用户相关错误 (2000-2999)
    USER_NOT_FOUND = (2001, "用户不存在")
    USER_ALREADY_EXISTS = (2002, "用户已存在")
    INVALID_CREDENTIALS = (2003, "用户名或密码错误")
    TOKEN_EXPIRED = (2004, "令牌已过期")
    TOKEN_INVALID = (2005, "无效令牌")
    PERMISSION_DENIED = (2006, "权限不足")
    
    # 车型相关错误 (3000-3999)
    VEHICLE_NOT_FOUND = (3001, "车型不存在")
    VEHICLE_ALREADY_EXISTS = (3002, "车型已存在")
    INVALID_VEHICLE_DATA = (3003, "车型数据无效")
    
    # 二手车相关错误 (4000-4999)
    SECOND_HAND_NOT_FOUND = (4001, "二手车信息不存在")
    INVALID_PRICE = (4002, "价格无效")
    VEHICLE_SOLD = (4003, "车辆已售出")
    
    # 新闻相关错误 (5000-5999)
    NEWS_NOT_FOUND = (5001, "新闻不存在")
    NEWS_ALREADY_PUBLISHED = (5002, "新闻已发布")
    
    # 数据库相关错误 (6000-6999)
    DATABASE_ERROR = (6001, "数据库操作失败")
    DUPLICATE_ENTRY = (6002, "数据重复")
    FOREIGN_KEY_ERROR = (6003, "外键约束错误")
    
    # 缓存相关错误 (7000-7999)
    CACHE_ERROR = (7001, "缓存操作失败")
    CACHE_MISS = (7002, "缓存未命中")
    
    def __init__(self, code: int, message: str):
        self.code = code
        self.message = message