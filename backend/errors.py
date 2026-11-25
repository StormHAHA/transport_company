class AppError(Exception):
    def __init__(self, status: int, message: str, field: str | None = None):
        super().__init__(message)
        self.status = status
        self.message = message
        self.field = field


def bad_input(message: str, field: str | None = None) -> AppError:
    return AppError(400, message, field)


def unauthorized(message: str = "Требуется вход") -> AppError:
    return AppError(401, message)


def forbidden() -> AppError:
    return AppError(403, "Недостаточно прав")


def not_found(message: str) -> AppError:
    return AppError(404, message)


def conflict(message: str) -> AppError:
    return AppError(409, message)
