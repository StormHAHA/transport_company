import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent

load_dotenv(PROJECT_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://app_backend:app_backend_pass@localhost:5432/transport_company")
REPORTS_DATABASE_URL = os.getenv(
    "REPORTS_DATABASE_URL", "postgresql://app_reports:app_reports_pass@localhost:5432/transport_company"
)
# без ключа сервер не запускается
JWT_SECRET = os.getenv("JWT_SECRET", "")
TOKEN_HOURS = 8

HTTP_PORT = int(os.getenv("HTTP_PORT", "8080"))
FRONTEND_DIR = Path(os.getenv("FRONTEND_DIR", PROJECT_DIR / "frontend" / "dist"))
