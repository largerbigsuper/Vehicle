from enum import Enum

class HTTPStatus(Enum):
    """HTTP状态码枚举"""
    
    # 2xx 成功
    OK = (200, "请求成功")
    CREATED = (201, "资源创建成功")
    ACCEPTED = (202, "请求已接受")
    NO_CONTENT = (204, "无内容")
    
    # 3xx 重定向
    MOVED_PERMANENTLY = (301, "永久重定向")
    FOUND = (302, "临时重定向")
    NOT_MODIFIED = (304, "未修改")
    
    # 4xx 客户端错误
    BAD_REQUEST = (400, "请求参数错误")
    UNAUTHORIZED = (401, "未授权")
    FORBIDDEN = (403, "禁止访问")
    NOT_FOUND = (404, "资源不存在")
    METHOD_NOT_ALLOWED = (405, "请求方法不允许")
    CONFLICT = (409, "资源冲突")
    UNPROCESSABLE_ENTITY = (422, "请求实体无法处理")
    TOO_MANY_REQUESTS = (429, "请求过于频繁")
    
    # 5xx 服务器错误
    INTERNAL_SERVER_ERROR = (500, "内部服务器错误")
    NOT_IMPLEMENTED = (501, "功能未实现")
    BAD_GATEWAY = (502, "网关错误")
    SERVICE_UNAVAILABLE = (503, "服务不可用")
    GATEWAY_TIMEOUT = (504, "网关超时")
    
    def __init__(self, code: int, message: str):
        self.code = code
        self.message = message

class APIResponseCode(Enum):
    """API业务响应码"""
    
    # 成功响应
    SUCCESS = (0, "操作成功")
    
    # 查询相关
    QUERY_SUCCESS = (1, "查询成功")
    QUERY_EMPTY = (2, "查询结果为空")
    
    # 创建相关
    CREATE_SUCCESS = (10, "创建成功")
    CREATE_FAILED = (11, "创建失败")
    
    # 更新相关
    UPDATE_SUCCESS = (20, "更新成功")
    UPDATE_FAILED = (21, "更新失败")
    UPDATE_NO_CHANGE = (22, "无数据变更")
    
    # 删除相关
    DELETE_SUCCESS = (30, "删除成功")
    DELETE_FAILED = (31, "删除失败")
    
    # 上传相关
    UPLOAD_SUCCESS = (40, "上传成功")
    UPLOAD_FAILED = (41, "上传失败")
    
    def __init__(self, code: int, message: str):
        self.code = code
        self.message = message