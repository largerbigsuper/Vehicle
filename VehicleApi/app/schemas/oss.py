"""
OSS文件上传相关Schema
"""
from pydantic import BaseModel
from typing import Optional

class FileUploadResponse(BaseModel):
    """文件上传响应"""
    url: str
    filename: str
    original_name: str
    size: int
    file_type: str
    mime_type: str
    upload_time: str

class FileUploadRequest(BaseModel):
    """文件上传请求（用于文档）"""
    file: str  # 实际是UploadFile，这里用于文档说明
    
    class Config:
        json_schema_extra = {
            "example": {
                "file": "选择要上传的文件"
            }
        }