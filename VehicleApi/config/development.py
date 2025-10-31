"""
开发环境配置
适用于本地开发调试
"""
import os
from pathlib import Path

# 项目根目录
BASE_DIR = Path(__file__).parent.parent

# 开发环境标识
ENVIRONMENT = "development"
DEBUG = True

# 数据库配置
DATABASE_CONFIG = {
    "url": "mysql+pymysql://vehicle_user:vehicle_pass@localhost:3306/vehicle_db?charset=utf8mb4",
    "echo": False,  # 设为True可查看SQL语句
    "pool_size": 5,
    "max_overflow": 10,
    "pool_timeout": 30,
    "pool_recycle": 3600,
}

# Redis配置
REDIS_CONFIG = {
    "url": "redis://localhost:6379/0",
    "decode_responses": True,
    "socket_timeout": 5,
    "socket_connect_timeout": 5,
    "retry_on_timeout": True,
}

# JWT配置
JWT_CONFIG = {
    "secret_key": "dev-secret-key-change-in-production",
    "algorithm": "HS256",
    "access_token_expire_minutes": 60,  # 开发环境延长到1小时
    "refresh_token_expire_days": 30,    # 开发环境延长到30天
}

# 服务器配置
SERVER_CONFIG = {
    "host": "0.0.0.0",
    "port": 8000,
    "reload": True,  # 开发环境启用热重载
    "workers": 1,
}

# 日志配置
LOGGING_CONFIG = {
    "level": "DEBUG",
    "format": "simple",
    "file": str(BASE_DIR / "logs" / "app_dev.log"),
    "max_size": "10MB",
    "backup_count": 5,
}

# 缓存配置
CACHE_CONFIG = {
    "ttl": 300,  # 5分钟，开发环境较短
    "prefix": "vehicle_dev:",
    "enabled": True,
}

# CORS配置 (开发环境宽松)
CORS_CONFIG = {
    "allow_origins": [
        "http://localhost:3000",
        "http://localhost:8080", 
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8080",
    ],
    "allow_credentials": True,
    "allow_methods": ["*"],
    "allow_headers": ["*"],
}

# 文件上传配置
UPLOAD_CONFIG = {
    "max_file_size": 50 * 1024 * 1024,  # 50MB
    "upload_path": str(BASE_DIR / "uploads_dev"),
    "allowed_extensions": ["jpg", "jpeg", "png", "gif", "pdf", "txt", "doc", "docx"],
}

# API文档配置
DOCS_CONFIG = {
    "title": "Vehicle API (Development)",
    "description": "两轮电动车平台API - 开发环境",
    "version": "1.0.0-dev",
    "docs_url": "/docs",
    "redoc_url": "/redoc",
    "openapi_url": "/openapi.json",
}

# 限流配置 (开发环境宽松)
RATE_LIMIT_CONFIG = {
    "requests": 1000,
    "window": 60,
    "enabled": False,  # 开发环境禁用限流
}

# 监控配置
MONITORING_CONFIG = {
    "enable_metrics": True,
    "metrics_port": 9090,
    "enable_profiler": False,  # 需要时可启用
    "enable_tracing": False,
}

# 邮件配置 (开发环境使用控制台)
EMAIL_CONFIG = {
    "backend": "console",  # 输出到控制台
    "smtp_host": "localhost",
    "smtp_port": 1025,
    "smtp_user": "dev@vehicle.local",
    "smtp_password": "dev_password",
    "smtp_tls": False,
}

# 安全配置
SECURITY_CONFIG = {
    "allowed_hosts": ["*"],  # 开发环境允许所有主机
    "csrf_enabled": False,   # 开发环境禁用CSRF
    "https_only": False,     # 开发环境不强制HTTPS
}

# 开发工具配置
DEV_TOOLS_CONFIG = {
    "mock_external_apis": True,
    "show_sql_queries": False,
    "enable_debug_toolbar": True,
    "auto_reload_templates": True,
}

# 测试配置
TEST_CONFIG = {
    "database_url": "sqlite+aiosqlite:///./test_dev.db",
    "cleanup_after_test": True,
    "mock_redis": False,
    "parallel_tests": False,
}

# 开发环境特定设置
DEV_SETTINGS = {
    "create_sample_data": True,   # 自动创建示例数据
    "reset_db_on_start": False,   # 启动时是否重置数据库
    "enable_sql_logging": False,  # 是否记录SQL日志
    "mock_payment": True,         # 模拟支付接口
    "mock_sms": True,            # 模拟短信接口
}