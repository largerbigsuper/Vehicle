from abc import ABC, abstractmethod
from typing import Any, List, Dict
from dataclasses import dataclass

@dataclass
class ValidationResult:
    """验证结果"""
    is_valid: bool
    errors: List[str]
    warnings: List[str] = None
    
    def __post_init__(self):
        if self.warnings is None:
            self.warnings = []

class ValidationRule(ABC):
    """验证规则基类"""
    
    def __init__(self, field_name: str, error_message: str = None):
        self.field_name = field_name
        self.error_message = error_message or f"Validation failed for {field_name}"
    
    @abstractmethod
    def validate(self, value: Any, context: Dict[str, Any] = None) -> ValidationResult:
        """执行验证"""
        pass

class RequiredRule(ValidationRule):
    """必填验证规则"""
    
    def validate(self, value: Any, context: Dict[str, Any] = None) -> ValidationResult:
        is_valid = value is not None and value != ""
        errors = [] if is_valid else [f"{self.field_name} 是必填项"]
        return ValidationResult(is_valid, errors)

class LengthRule(ValidationRule):
    """长度验证规则"""
    
    def __init__(self, field_name: str, min_length: int = None, max_length: int = None):
        super().__init__(field_name)
        self.min_length = min_length
        self.max_length = max_length
    
    def validate(self, value: Any, context: Dict[str, Any] = None) -> ValidationResult:
        if value is None:
            return ValidationResult(True, [])
        
        length = len(str(value))
        errors = []
        
        if self.min_length and length < self.min_length:
            errors.append(f"{self.field_name} 长度不能少于 {self.min_length} 个字符")
        
        if self.max_length and length > self.max_length:
            errors.append(f"{self.field_name} 长度不能超过 {self.max_length} 个字符")
        
        return ValidationResult(len(errors) == 0, errors)

class RangeRule(ValidationRule):
    """数值范围验证规则"""
    
    def __init__(self, field_name: str, min_value: float = None, max_value: float = None):
        super().__init__(field_name)
        self.min_value = min_value
        self.max_value = max_value
    
    def validate(self, value: Any, context: Dict[str, Any] = None) -> ValidationResult:
        if value is None:
            return ValidationResult(True, [])
        
        try:
            num_value = float(value)
            errors = []
            
            if self.min_value is not None and num_value < self.min_value:
                errors.append(f"{self.field_name} 不能小于 {self.min_value}")
            
            if self.max_value is not None and num_value > self.max_value:
                errors.append(f"{self.field_name} 不能大于 {self.max_value}")
            
            return ValidationResult(len(errors) == 0, errors)
        
        except (ValueError, TypeError):
            return ValidationResult(False, [f"{self.field_name} 必须是有效的数值"])

class RegexRule(ValidationRule):
    """正则表达式验证规则"""
    
    def __init__(self, field_name: str, pattern: str, error_message: str = None):
        super().__init__(field_name, error_message)
        import re
        self.pattern = re.compile(pattern)
    
    def validate(self, value: Any, context: Dict[str, Any] = None) -> ValidationResult:
        if value is None:
            return ValidationResult(True, [])
        
        is_valid = bool(self.pattern.match(str(value)))
        errors = [] if is_valid else [self.error_message]
        return ValidationResult(is_valid, errors)

class UniqueRule(ValidationRule):
    """唯一性验证规则"""
    
    def __init__(self, field_name: str, check_function: callable):
        super().__init__(field_name)
        self.check_function = check_function
    
    def validate(self, value: Any, context: Dict[str, Any] = None) -> ValidationResult:
        if value is None:
            return ValidationResult(True, [])
        
        is_unique = not self.check_function(value, context)
        errors = [] if is_unique else [f"{self.field_name} 已存在"]
        return ValidationResult(is_unique, errors)

class CustomRule(ValidationRule):
    """自定义验证规则"""
    
    def __init__(self, field_name: str, validator_function: callable, error_message: str = None):
        super().__init__(field_name, error_message)
        self.validator_function = validator_function
    
    def validate(self, value: Any, context: Dict[str, Any] = None) -> ValidationResult:
        try:
            is_valid = self.validator_function(value, context)
            errors = [] if is_valid else [self.error_message]
            return ValidationResult(is_valid, errors)
        except Exception as e:
            return ValidationResult(False, [f"{self.field_name} 验证失败: {str(e)}"])