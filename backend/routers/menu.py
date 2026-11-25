from fastapi import APIRouter, Depends

import db
from i18n import get_lang
from security import User, current_user

router = APIRouter(tags=["Меню"])


@router.get("/menu", summary="Дерево меню для роли пользователя")
def get_menu(user: User = Depends(current_user), lang: str = Depends(get_lang)):
    items = db.fetch_all(
        """SELECT m.id, m.parent_id,
                  CASE WHEN %s = 'en' THEN COALESCE(m.title_en, m.title) ELSE m.title END AS title,
                  m.module, m.action,
                  COALESCE(p.can_read, false)   AS read,
                  COALESCE(p.can_create, false) AS create,
                  COALESCE(p.can_update, false) AS update,
                  COALESCE(p.can_delete, false) AS delete
           FROM app_menu m
           LEFT JOIN app_role_permissions p ON p.menu_id = m.id AND p.role_id = %s
           ORDER BY m.sort_order, m.id""",
        (lang, user.role_id),
    )
    return build_tree(items)


def build_tree(items: list[dict], parent_id: int | None = None) -> list[dict]:
    tree = []
    for it in items:
        if it["parent_id"] != parent_id:
            continue
        if it["module"]:
            if it["read"]:
                perm = {k: it[k] for k in ("read", "create", "update", "delete")}
                tree.append({"id": it["id"], "title": it["title"], "module": it["module"],
                             "action": it["action"], "perm": perm})
        else:
            children = build_tree(items, it["id"])
            if children:
                tree.append({"id": it["id"], "title": it["title"], "children": children})
    return tree
