import psycopg
from fastapi import APIRouter, Depends
from pydantic import BaseModel

import db
from i18n import get_lang
from access import audit, require
from errors import bad_input, forbidden, not_found
from security import User, current_user

router = APIRouter(tags=["Документы"])


class SqlIn(BaseModel):
    sql: str = ""


@router.get("/documents/{code}", summary="Готовый запрос документа")
def get_document(code: str, user: User = Depends(current_user), lang: str = Depends(get_lang)):
    require(user, ["docs"], code, "read")
    doc = db.fetch_one(
        """SELECT CASE WHEN %s = 'en' THEN COALESCE(title_en, title) ELSE title END AS title,
                  CASE WHEN %s = 'en' THEN COALESCE(description_en, description) ELSE description END AS description,
                  sql_text
           FROM app_documents WHERE code = %s""",
        (lang, lang, code),
    )
    if doc is None:
        raise not_found("Документ не найден")
    return doc


@router.post("/sql", summary="Выполнить SQL-запрос (только чтение)")
def run_sql(body: SqlIn, user: User = Depends(current_user)):
    has_docs = db.fetch_one(
        """SELECT 1 FROM app_menu m JOIN app_role_permissions p ON p.menu_id = m.id
           WHERE m.module = 'docs' AND p.role_id = %s AND p.can_read LIMIT 1""",
        (user.role_id,),
    )
    if has_docs is None:
        raise forbidden()
    if not body.sql.strip():
        raise bad_input("Введите запрос")

    audit(user.login, "sql_run", None, body.sql[:500])
    return run_read_only(body.sql)


def run_read_only(query: str) -> dict:
    # логин app_reports, транзакция только для чтения, одна команда, таймаут 5 секунд
    with db.reports_pool.connection() as conn:
        try:
            conn.execute("SET TRANSACTION READ ONLY")
            conn.execute("SET LOCAL statement_timeout = '5s'")
            cur = conn.execute(query, prepare=True)
            if cur.description is None:
                raise bad_input("Запрос не возвращает данных")
            columns = [d.name for d in cur.description]
            rows = [[db.to_json(v) for v in row] for row in cur.fetchmany(db.ROW_LIMIT)]
        except psycopg.Error as e:
            raise bad_input("Ошибка запроса: " + (e.diag.message_primary or str(e)))
        finally:
            conn.rollback()  # ничего не фиксируем
    return {"columns": columns, "rows": rows}
