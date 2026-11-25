import logging

import db
from errors import forbidden
from security import User

log = logging.getLogger("app")

TABLE_MODULES = ["refs", "data", "admin"]


# пункт меню служит белым списком имен таблиц
def get_perm(role_id: int, modules: list[str], action: str) -> dict | None:
    return db.fetch_one(
        """SELECT p.can_read AS read, p.can_create AS create, p.can_update AS update, p.can_delete AS delete
           FROM app_menu m
           JOIN app_role_permissions p ON p.menu_id = m.id
           WHERE m.module = ANY(%s) AND m.action = %s AND p.role_id = %s""",
        (modules, action, role_id),
    )


def require(user: User, modules: list[str], action: str, right: str) -> dict:
    perm = get_perm(user.role_id, modules, action)
    if perm is None or not perm[right]:
        raise forbidden()
    return perm


def audit(login: str, action: str, obj: str | None = None, details: str | None = None) -> None:
    try:
        db.execute(
            "INSERT INTO app_audit_log (login, action, object, details) VALUES (%s, %s, %s, %s)",
            (login, action, obj, details),
        )
    except Exception:  # сбой журнала не ломает основную операцию
        log.exception("не удалось записать журнал")
