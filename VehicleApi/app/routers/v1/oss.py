# 标准库
import os
import uuid
from datetime import datetime
from typing import List, Optional

# 第三方库
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from fastapi.responses import JSONResponse

# 本地应用
from ...core.auth.decorators import get_current_active_user
from ...models.user import User
from ...core.handlers.response_wrapper import api_response
from ...core.responses import SuccessResponse
from ...schemas.oss import FileUploadResponse

router = APIRouter(prefix="/oss", tags=["文件上传"])

# 文件类型配置
FILE_TYPES = {
    'image': {
        'extensions': {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'},
        'max_size': 10 * 1024 * 1024,  # 10MB
        'mime_types': {'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp', 'image/svg+xml'}
    },
    'video': {
        'extensions': {'.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm', '.mkv'},
        'max_size': 100 * 1024 * 1024,  # 100MB
        'mime_types': {'video/mp4', 'video/avi', 'video/quicktime', 'video/x-ms-wmv', 'video/x-flv', 'video/webm', 'video/x-matroska'}
    },
    'document': {
        'extensions': {'.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt'},
        'max_size': 20 * 1024 * 1024,  # 20MB
        'mime_types': {'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
    }
}

def get_file_type(filename: str, content_type: str) -> Optional[str]:
    """根据文件名和MIME类型判断文件类型"""
    file_ext = os.path.splitext(filename)[1].lower()
    
    for file_type, config in FILE_TYPES.items():
        if file_ext in config['extensions'] or content_type in config['mime_types']:
            return file_type
    return None

def validate_file(file: UploadFile, allowed_types: List[str] = None) -> tuple[str, int]:
    """验证文件类型和大小"""
    if not file.filename:
        raise HTTPException(status_code=400, detail="文件名不能为空")
    
    # 判断文件类型
    file_type = get_file_type(file.filename, file.content_type or '')
    if not file_type:
        raise HTTPException(status_code=400, detail="不支持的文件格式")
    
    # 检查是否在允许的类型中
    if allowed_types and file_type not in allowed_types:
        raise HTTPException(status_code=400, detail=f"只允许上传 {', '.join(allowed_types)} 类型的文件")
    
    return file_type, FILE_TYPES[file_type]['max_size']

@router.post("/upload", response_model=SuccessResponse[FileUploadResponse])
@api_response("文件上传成功")
async def upload_file(
    file: UploadFile = File(...),
    file_types: Optional[str] = None,  # 可选：限制允许的文件类型，逗号分隔
    current_user: User = Depends(get_current_active_user)
):
    """通用文件上传接口
    
    支持的文件类型：
    - image: jpg, jpeg, png, gif, webp, bmp, svg (最大10MB)
    - video: mp4, avi, mov, wmv, flv, webm, mkv (最大100MB)
    - document: pdf, doc, docx, xls, xlsx, ppt, pptx, txt (最大20MB)
    
    参数：
    - file_types: 可选，限制允许的文件类型，例如 "image" 或 "image,video"
    """
    # 解析允许的文件类型（如果指定）
    allowed_types = None
    if file_types:
        allowed_types = [t.strip() for t in file_types.split(',') if t.strip()]
    
    # 验证文件
    file_type, max_size = validate_file(file, allowed_types)
    
    # 读取文件内容并检查大小
    content = await file.read()
    if len(content) > max_size:
        max_size_mb = max_size // (1024 * 1024)
        raise HTTPException(status_code=400, detail=f"{file_type}文件大小不能超过{max_size_mb}MB")
    
    # 生成唯一文件名
    file_ext = os.path.splitext(file.filename)[1].lower()
    unique_filename = f"{uuid.uuid4().hex}{file_ext}"
    
    # 创建目录结构：按用户ID和文件类型分组，再按日期分组
    date_folder = datetime.now().strftime("%Y/%m")
    upload_dir = f"static/oss/users/{current_user.id}/{file_type}/{date_folder}"
    os.makedirs(upload_dir, exist_ok=True)
    
    # 保存文件
    file_path = os.path.join(upload_dir, unique_filename)
    with open(file_path, "wb") as f:
        f.write(content)
    
    # 返回文件信息
    file_url = f"/static/oss/users/{current_user.id}/{file_type}/{date_folder}/{unique_filename}"
    upload_time = datetime.now().isoformat()
    
    return FileUploadResponse(
        url=file_url,
        filename=unique_filename,
        original_name=file.filename,
        size=len(content),
        file_type=file_type,
        mime_type=file.content_type or 'application/octet-stream',
        upload_time=upload_time
    )

