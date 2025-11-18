"""
路由配置管理
"""
from typing import Dict, List
from dataclasses import dataclass

@dataclass
class RouteInfo:
    """路由信息"""
    method: str
    path: str
    description: str
    auth_required: bool = False
    permissions: List[str] = None

class RouteRegistry:
    """路由注册表"""
    
    def __init__(self):
        self.routes: Dict[str, List[RouteInfo]] = {}
    
    def register_module(self, module_name: str, routes: List[RouteInfo]):
        """注册模块路由"""
        self.routes[module_name] = routes
    
    def get_all_routes(self) -> Dict[str, List[RouteInfo]]:
        """获取所有路由"""
        return self.routes
    
    def get_module_routes(self, module_name: str) -> List[RouteInfo]:
        """获取指定模块路由"""
        return self.routes.get(module_name, [])

# 全局路由注册表
route_registry = RouteRegistry()

# 认证模块路由
AUTH_ROUTES = [
    RouteInfo("POST", "/register", "用户注册"),
    RouteInfo("POST", "/login", "用户登录"),
    RouteInfo("POST", "/refresh", "刷新令牌"),
    RouteInfo("POST", "/logout", "用户登出", auth_required=True),
    RouteInfo("POST", "/logout-all", "登出所有会话", auth_required=True),
    RouteInfo("POST", "/change-password", "修改密码", auth_required=True),
    RouteInfo("GET", "/me", "获取当前用户信息", auth_required=True),
    RouteInfo("GET", "/sessions", "获取用户会话列表", auth_required=True),
    RouteInfo("GET", "/login-history", "获取登录历史", auth_required=True),
    RouteInfo("GET", "/permissions", "获取用户权限", auth_required=True),
    RouteInfo("POST", "/validate-password", "验证密码强度"),
    RouteInfo("POST", "/admin/assign-role", "分配角色", auth_required=True, permissions=["admin"]),
    RouteInfo("DELETE", "/admin/remove-role", "移除角色", auth_required=True, permissions=["admin"]),
]

# 车辆模块路由
VEHICLE_ROUTES = [
    RouteInfo("GET", "/", "获取车辆列表"),
    RouteInfo("GET", "/{vehicle_id}", "获取车辆详情"),
    RouteInfo("POST", "/", "创建车辆", auth_required=True, permissions=["vehicle:create"]),
    RouteInfo("PUT", "/{vehicle_id}", "更新车辆", auth_required=True, permissions=["vehicle:update"]),
    RouteInfo("DELETE", "/{vehicle_id}", "删除车辆", auth_required=True, permissions=["vehicle:delete"]),
    RouteInfo("GET", "/search/", "搜索车辆"),
]

# 新闻模块路由
NEWS_ROUTES = [
    RouteInfo("GET", "/", "获取新闻列表"),
    RouteInfo("GET", "/{news_id}", "获取新闻详情"),
    RouteInfo("POST", "/", "发布新闻", auth_required=True, permissions=["admin"]),
    RouteInfo("GET", "/search/", "搜索新闻"),
]

# 二手车模块路由
SECOND_HAND_ROUTES = [
    RouteInfo("GET", "/", "获取二手车列表"),
    RouteInfo("GET", "/{vehicle_id}", "获取二手车详情"),
    RouteInfo("POST", "/", "发布二手车信息", auth_required=True),
    RouteInfo("GET", "/my/", "获取我的发布", auth_required=True),
    RouteInfo("PUT", "/{vehicle_id}/status", "更新车辆状态", auth_required=True),
]

# 维护指南模块路由
MAINTENANCE_ROUTES = [
    RouteInfo("GET", "/", "获取维护指南列表"),
    RouteInfo("GET", "/{guide_id}", "获取维护指南详情"),
    RouteInfo("POST", "/", "创建维护指南", auth_required=True, permissions=["admin"]),
    RouteInfo("GET", "/search/", "搜索维护指南"),
]

# 改装知识模块路由
MODIFICATION_ROUTES = [
    RouteInfo("GET", "/", "获取改装知识列表"),
    RouteInfo("GET", "/{mod_id}", "获取改装知识详情"),
    RouteInfo("POST", "/", "创建改装知识", auth_required=True, permissions=["admin"]),
    RouteInfo("GET", "/search/", "搜索改装知识"),
]

# 监控模块路由
MONITORING_ROUTES = [
    RouteInfo("GET", "/health/db", "数据库健康检查"),
    RouteInfo("GET", "/health/redis", "Redis健康检查"),
]

# 注册所有路由
route_registry.register_module("auth", AUTH_ROUTES)
route_registry.register_module("vehicles", VEHICLE_ROUTES)
route_registry.register_module("news", NEWS_ROUTES)
route_registry.register_module("second_hand", SECOND_HAND_ROUTES)
route_registry.register_module("maintenance", MAINTENANCE_ROUTES)
route_registry.register_module("modification", MODIFICATION_ROUTES)
route_registry.register_module("monitoring", MONITORING_ROUTES)

def get_route_summary():
    """获取路由摘要"""
    summary = {}
    for module_name, routes in route_registry.get_all_routes().items():
        summary[module_name] = {
            "prefix": f"/api/v1/{module_name.replace('_', '-')}",
            "total_routes": len(routes),
            "auth_required_routes": len([r for r in routes if r.auth_required]),
            "public_routes": len([r for r in routes if not r.auth_required]),
            "endpoints": [f"{r.method} {r.path} - {r.description}" for r in routes]
        }
    return summary