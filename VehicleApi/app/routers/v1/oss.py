# 标准库
import os
import uuid
from datetime import datetime
from typing import List

# 第三方库
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from fastapi.responses import JSONResponse

# 本地应用
from ...core.auth.decorators import get_current_active_user
from ...models.user import User
from ...core.response_wrapper import api_response
from ...schemas.responses import SuccessResponse

router = APIRouter(prefix="/oss")

# 允许的图片格式
ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.webp'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def allowed_file(filename: str) -> bool:
    """检查文件扩展名是否允许"""
    return '.' in filename and \
           os.path.splitext(filename)[1].lower() in ALLOWED_EXTENSIONS

@router.post("/avatar", response_model=SuccessResponse[dict])
@api_response("头像上传成功")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user)
):
    """上传用户头像"""
    # 检查文件类型
    if not allowed_file(file.filename):
        raise HTTPException(status_code=400, detail="不支持的文件格式，请上传 jpg, jpeg, png, gif, webp 格式的图片")
    
    # 检查文件大小
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="文件大小不能超过5MB")
    
    # 生成唯一文件名
    file_ext = os.path.splitext(file.filename)[1].lower()
    unique_filename = f"{uuid.uuid4().hex}{file_ext}"
    
    # 创建用户专属目录
    upload_dir = f"static/oss/users/{current_user.id}/avatars"
    os.makedirs(upload_dir, exist_ok=True)
    
    # 保存文件
    file_path = os.path.join(upload_dir, unique_filename)
    with open(file_path, "wb") as f:
        f.write(content)
    
    # 返回文件URL
    file_url = f"/static/oss/users/{current_user.id}/avatars/{unique_filename}"
    
    return {
        "url": file_url,
        "filename": unique_filename,
        "original_name": file.filename,
        "size": len(content)
    }

@router.post("/image", response_model=SuccessResponse[dict])
@api_response("图片上传成功")
async def upload_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user)
):
    """上传通用图片"""
    # 检查文件类型
    if not allowed_file(file.filename):
        raise HTTPException(status_code=400, detail="不支持的文件格式，请上传 jpg, jpeg, png, gif, webp 格式的图片")
    
    # 检查文件大小
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="文件大小不能超过5MB")
    
    # 生成唯一文件名
    file_ext = os.path.splitext(file.filename)[1].lower()
    unique_filename = f"{uuid.uuid4().hex}{file_ext}"
    
    # 创建用户专属目录（按日期分组）
    date_folder = datetime.now().strftime("%Y/%m")
    upload_dir = f"static/oss/users/{current_user.id}/images/{date_folder}"
    os.makedirs(upload_dir, exist_ok=True)
    
    # 保存文件
    file_path = os.path.join(upload_dir, unique_filename)
    with open(file_path, "wb") as f:
        f.write(content)
    
    # 返回文件URL
    file_url = f"/static/oss/users/{current_user.id}/images/{date_folder}/{unique_filename}"
    
    return {
        "url": file_url,
        "filename": unique_filename,
        "original_name": file.filename,
        "size": len(content)
    }