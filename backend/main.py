import logging
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, JSONResponse

import config
import db
from errors import AppError
from i18n import lang_of, tr
from routers import analytics, auth, documents, menu, tables, users

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("app")


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not config.JWT_SECRET:
        raise RuntimeError("Не задан JWT_SECRET (см. .env.example)")
    db.pool.open(wait=True)
    db.reports_pool.open(wait=True)
    yield
    db.pool.close()
    db.reports_pool.close()


app = FastAPI(title="ИС «Транспортное предприятие»", version="2.0", docs_url="/swagger", lifespan=lifespan)

for module in (auth, menu, tables, documents, analytics, users):
    app.include_router(module.router, prefix="/api/v1")


def error_response(request: Request, message: str, status: int, field: str | None = None) -> JSONResponse:
    lang = lang_of(request.headers.get("accept-language"))
    return JSONResponse({"error": tr(message, lang), "field": field}, status_code=status)


@app.exception_handler(AppError)
def app_error(request: Request, exc: AppError):
    log.warning("%s %s -> %d %s", request.method, request.url.path, exc.status, exc.message)
    return error_response(request, exc.message, exc.status, exc.field)


@app.exception_handler(RequestValidationError)
def validation_error(request: Request, exc: RequestValidationError):
    return error_response(request, "Неверный формат запроса", 400)


@app.exception_handler(Exception)
def unexpected_error(request: Request, exc: Exception):
    log.exception("ошибка при обработке %s %s", request.method, request.url.path)
    return error_response(request, "Ошибка сервера", 500)


@app.get("/{path:path}", include_in_schema=False)
def frontend(path: str, request: Request):
    if path.startswith("api/"):
        return error_response(request, "Нет такого адреса API", 404)
    dist = config.FRONTEND_DIR.resolve()
    file = (dist / path).resolve()
    if file.is_file() and file.is_relative_to(dist):  # нельзя выйти за пределы dist
        return FileResponse(file)
    return FileResponse(dist / "index.html")


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=config.HTTP_PORT)
