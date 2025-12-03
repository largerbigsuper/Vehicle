# 标准库
import os
from typing import Optional

# 第三方库
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Database Configuration
    database_url: str = "mysql+pymysql://vehicle_user:vehicle_pass@localhost:13306/vehicle_db?charset=utf8mb4"
    
    # JWT Configuration
    secret_key: str = "your-secret-key-here"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 30
    
    # Application Configuration
    environment: str = "development"
    debug: bool = True
    testing: bool = False
    
    # Redis Configuration
    redis_url: str = "redis://localhost:6379/0"
    redis_password: Optional[str] = None
    redis_max_connections: int = 10
    cache_expire_time: int = 300
    
    # Server Configuration
    host: str = "0.0.0.0"
    port: int = 8000
    
    # Logging Configuration
    log_level: str = "INFO"
    
    model_config = {
        "env_file": [
            os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env.local"),
            os.path.join(os.path.dirname(os.path.dirname(__file__)), f".env.{os.getenv('ENVIRONMENT', 'development')}"),
            os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
        ],
        "extra": "ignore"
    }

settings = Settings()