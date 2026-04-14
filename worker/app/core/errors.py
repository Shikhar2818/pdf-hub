class ToolError(Exception):
    """User-facing tool failure with safe message."""

    def __init__(self, message: str, code: str = "TOOL_ERROR"):
        super().__init__(message)
        self.message = message
        self.code = code


class ValidationError(ToolError):
    def __init__(self, message: str):
        super().__init__(message, code="VALIDATION_ERROR")
