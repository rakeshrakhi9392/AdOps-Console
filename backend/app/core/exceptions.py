class AppError(Exception):
    """Application error that maps to Express-style { message } responses."""

    def __init__(self, status_code: int, message: str):
        self.status_code = status_code
        self.message = message
        super().__init__(message)
