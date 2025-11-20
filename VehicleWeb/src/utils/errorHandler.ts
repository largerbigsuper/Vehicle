/**
 * 统一的错误处理工具
 */

export const getErrorMessage = (error: any): string => {
  // 网络连接错误
  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return '网络连接失败，请检查网络或稍后重试';
  }
  
  // 服务器错误
  if (error.status >= 500) {
    return '服务器暂时无法响应，请稍后重试';
  }
  
  // 客户端错误
  if (error.status >= 400 && error.status < 500) {
    return error.detail || error.message || '请求失败，请检查输入信息';
  }
  
  // 其他错误
  return error.message || error.detail || '操作失败，请重试';
};

export const handleApiError = async (response: Response): Promise<never> => {
  let errorMessage = '请求失败';
  
  try {
    const errorData = await response.json();
    errorMessage = errorData.detail || errorData.message || errorMessage;
  } catch {
    // 无法解析错误响应，使用默认消息
    if (response.status >= 500) {
      errorMessage = '服务器暂时无法响应，请稍后重试';
    } else if (response.status === 404) {
      errorMessage = '请求的资源不存在';
    } else if (response.status === 403) {
      errorMessage = '没有权限执行此操作';
    } else if (response.status === 401) {
      errorMessage = '登录已过期，请重新登录';
    }
  }
  
  const error = new Error(errorMessage);
  (error as any).status = response.status;
  throw error;
};