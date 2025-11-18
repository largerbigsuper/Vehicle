#!/usr/bin/env python3
"""
包导入规范检查脚本
检查项目中的Python文件是否符合导入规范
"""

import os
import re
import sys
from pathlib import Path
from typing import List, Tuple, Dict



def check_relative_imports(file_path: str) -> List[str]:
    """检查相对导入是否符合规范"""
    errors = []
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 检查深层相对导入
    deep_relative_pattern = r'from \.\.\..*? import'
    for line_num, line in enumerate(content.split('\n'), 1):
        if re.search(deep_relative_pattern, line):
            errors.append(f"行 {line_num}: 避免使用深层相对导入: {line.strip()}")
    
    return errors

def check_file(file_path: str) -> Dict[str, List[str]]:
    """检查单个文件的导入规范"""
    errors = {
        'relative_imports': check_relative_imports(file_path)
    }
    return errors

def main():
    """主函数"""
    project_root = Path(__file__).parent.parent
    app_dir = project_root / 'app'
    
    if not app_dir.exists():
        print("错误: 找不到app目录")
        sys.exit(1)
    
    total_files = 0
    error_files = 0
    
    print("检查包导入规范...")
    print("=" * 50)
    
    # 遍历所有Python文件
    for py_file in app_dir.rglob('*.py'):
        if py_file.name == '__init__.py':
            continue
            
        total_files += 1
        relative_path = py_file.relative_to(project_root)
        
        errors = check_file(str(py_file))
        has_errors = any(errors.values())
        
        if has_errors:
            error_files += 1
            print(f"\n[ERROR] {relative_path}")
            
            for error_type, error_list in errors.items():
                if error_list:
                    print(f"  {error_type}:")
                    for error in error_list:
                        print(f"    - {error}")
        else:
            print(f"[OK] {relative_path}")
    
    print("\n" + "=" * 50)
    print(f"检查完成:")
    print(f"  总文件数: {total_files}")
    print(f"  有问题的文件: {error_files}")
    print(f"  通过率: {((total_files - error_files) / total_files * 100):.1f}%")
    
    if error_files > 0:
        print("\n修复建议:")
        print("  1. 包内导入使用相对导入 (from .module import Class)")
        print("  2. 跨包导入使用绝对导入 (from app.package.module import Class)")
        print("  3. 避免使用深层相对导入 (from ...package import Class)")
        sys.exit(1)
    else:
        print("\n所有文件都符合导入规范!")

if __name__ == '__main__':
    main()